import { Readable } from 'stream';
import { Prisma, AddonType, AiModel, AiGenerationType, PlanTier } from '@prisma/client';
import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { env } from '../../config/env';
import { NotFoundError, ValidationError, AuthorizationError, ExternalServiceError } from '../../utils/errors';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';
import { verifyRazorpaySignature, verifyRazorpayWebhook } from '../../utils/crypto';
import { cache } from '../../utils/cache';
import { PLANS, PLAN_PRICES } from '../../config/plans.config';
import { AI_TEXT_LIMITS } from '../../middleware/ai-credit-check';
import { PDFService } from '../../services/pdf.service';
import { EmailService, sendCancellationEmail } from '../../services/email.service';
import { OutboundWebhookService } from '../webhooks/outbound.service';
import { logger } from '../../utils/logger';

async function createRazorpayOrder(amount: number, receipt: string): Promise<{ id: string }> {
  const keyId = env.RAZORPAY_KEY_ID;
  const keySecret = env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return { id: `order_dev_${Date.now()}` };
  }

  const credentials = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${credentials}` },
    body: JSON.stringify({ amount, currency: 'INR', receipt }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new ExternalServiceError('Razorpay', `Order creation failed: ${error}`);
  }

  return response.json() as Promise<{ id: string }>;
}

export const BillingService = {
  listPlans() {
    return Promise.resolve(PLANS);
  },

  async listPlanFeatures(planId?: string) {
    const cacheKey = `plan:features:${planId ?? 'global'}`;
    return cache.getOrSet(cacheKey, 600, async () => {
      try {
        return await prisma.$queryRaw<unknown[]>`
          SELECT pf.*, json_agg(pfv.* ORDER BY pfv.plan_tier) AS values
          FROM plan_features pf
          LEFT JOIN plan_feature_values pfv ON pfv.feature_id = pf.id
          GROUP BY pf.id
          ORDER BY pf.sort_order ASC
        `;
      } catch {
        return [];
      }
    });
  },

  async getCurrentSubscription(candidateId: string) {
    const sub = await prisma.subscription.findFirst({
      where: { candidateId, status: { in: ['ACTIVE', 'TRIALING', 'PAST_DUE'] } },
      orderBy: { createdAt: 'desc' },
      include: { addOns: true },
    });
    if (!sub) throw new NotFoundError('Active subscription');
    return sub;
  },

  async createUpgradeOrder(candidateId: string, planTier: PlanTier) {
    const amount = PLAN_PRICES[planTier];
    const receipt = `upgrade_${candidateId}_${Date.now()}`;
    const order = await createRazorpayOrder(amount, receipt);

    return {
      orderId: order.id,
      amount,
      currency: 'INR',
      keyId: env.RAZORPAY_KEY_ID ?? 'rzp_test_placeholder',
      planTier,
    };
  },

  async verifyAndApplyUpgrade(
    candidateId: string,
    dto: {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
      planTier: PlanTier;
    },
  ) {
    const secret = env.RAZORPAY_KEY_SECRET ?? 'dev_secret';
    const valid = verifyRazorpaySignature(
      dto.razorpayOrderId,
      dto.razorpayPaymentId,
      dto.razorpaySignature,
      secret,
    );
    if (!valid && env.NODE_ENV === 'production')
      throw new ValidationError('Invalid payment signature');

    const now = new Date();
    const endsAt = new Date(now);
    endsAt.setFullYear(endsAt.getFullYear() + 1);

    const amount = PLAN_PRICES[dto.planTier];

    // Upsert subscription (candidateId is unique — only one sub per candidate)
    const updatedSub = await prisma.subscription.upsert({
      where: { candidateId },
      update: {
        planTier: dto.planTier as never,
        status: 'ACTIVE',
        priceMonthly: Math.round(amount / 12),
        currentPeriodStart: now,
        currentPeriodEnd: endsAt,
        cancelledAt: null,
        cancelAtPeriodEnd: false,
      },
      create: {
        candidateId,
        planTier: dto.planTier as never,
        status: 'ACTIVE',
        priceMonthly: Math.round(amount / 12),
        currentPeriodStart: now,
        currentPeriodEnd: endsAt,
      },
    });

    const invoice = await prisma.invoice.create({
      data: {
        candidateId,
        subscriptionId: updatedSub.id,
        number: `INV-${Date.now()}`,
        description: `NetaWin ${dto.planTier} Plan — Annual`,
        amountDue: amount,
        amountPaid: amount,
        currency: 'INR',
        status: 'PAID',
        paidAt: now,
        razorpayPaymentId: dto.razorpayPaymentId,
        lineItems: [
          { description: `NetaWin ${dto.planTier} Plan`, amount },
        ] as Prisma.InputJsonValue,
      },
    });

    // Send notification email in background
    BillingService.sendInvoiceNotification(candidateId, invoice).catch((err) => {
      logger.error({ err, candidateId, invoiceId: invoice.id }, 'Failed to initiate invoice email background task');
    });

    // Trigger outbound webhook for Plan 4+ partners
    OutboundWebhookService.dispatch(candidateId, 'subscription.created', updatedSub).catch(err => {
      logger.error({ err, candidateId }, 'Failed to dispatch subscription webhook');
    });

    return updatedSub;
  },

  async verifyAddonPayment(
    candidateId: string,
    dto: {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
      type: string;
      quantity: number;
    },
  ) {
    const secret = env.RAZORPAY_KEY_SECRET ?? 'dev_secret';
    const valid = verifyRazorpaySignature(
      dto.razorpayOrderId,
      dto.razorpayPaymentId,
      dto.razorpaySignature,
      secret,
    );
    if (!valid && env.NODE_ENV === 'production')
      throw new ValidationError('Invalid payment signature');

    // Re-calculate amount to verify integrity
    const addonPrices: Record<string, number> = {
      AI_TEXT_PACK: 999,
      AI_IMAGE_PACK: 1999,
      SMS_PACK: 299,
      ROBOCALL_PACK: 499,
      SOCIAL_ACCOUNT: 2999,
    };
    const unitPrice = addonPrices[dto.type] ?? 999;
    const amount = unitPrice * dto.quantity;
    const now = new Date();
    const expiresAt = new Date(now);
    expiresAt.setFullYear(expiresAt.getFullYear() + 1); // Standard 1 year validity

    const sub = await prisma.subscription.findUnique({ where: { candidateId } });

    const invoice = await prisma.invoice.create({
      data: {
        candidateId,
        subscriptionId: sub?.id,
        number: `INV-ADDON-${Date.now()}`,
        description: `NetaWin Add-on: ${dto.type.replace(/_/g, ' ')}`,
        amountDue: amount,
        amountPaid: amount,
        status: 'PAID',
        paidAt: now,
        razorpayPaymentId: dto.razorpayPaymentId,
        lineItems: [{ description: `${dto.type} x ${dto.quantity}`, amount }] as Prisma.InputJsonValue,
      },
    });

    const existingAddon = await prisma.addOn.findFirst({
      where: {
        candidateId,
        type: dto.type as AddonType,
        expiresAt: { gt: now },
      },
    });

    let addon;
    if (existingAddon) {
      addon = await prisma.addOn.update({
        where: { id: existingAddon.id },
        data: {
          quantity: { increment: dto.quantity },
          remaining: { increment: dto.quantity },
          priceTotal: { increment: amount },
          expiresAt, // Refresh expiry to 1 year from the latest purchase
          invoiceId: invoice.id, // Reference the latest transaction
        },
      });
    } else {
      addon = await prisma.addOn.create({
        data: {
          candidateId,
          subscriptionId: sub?.id,
          invoiceId: invoice.id,
          type: dto.type as AddonType,
          quantity: dto.quantity,
          remaining: dto.quantity,
          priceTotal: amount,
          expiresAt,
        },
      });
    }

    BillingService.sendInvoiceNotification(candidateId, invoice).catch((err) => {
      logger.error({ err, candidateId, invoiceId: invoice.id }, 'Failed to send add-on invoice email');
    });

    return addon;
  },

  async listInvoices(candidateId: string, query: { page: number; limit: number }) {
    const { page, limit } = query;
    const where = { candidateId };

    const [total, items] = await Promise.all([
      prisma.invoice.count({ where }),
      prisma.invoice.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async purchaseAddon(candidateId: string, dto: { type: string; quantity: number }) {
    const sub = await prisma.subscription.findFirst({
      where: { candidateId, status: { in: ['ACTIVE', 'TRIALING'] } },
    });
    if (!sub) throw new ValidationError('Active subscription required to purchase add-ons');

    // Unit prices per add-on type (paise)
    const addonPrices: Record<string, number> = {
      AI_TEXT_PACK: 999,
      AI_IMAGE_PACK: 1999,
      SMS_PACK: 299,
      ROBOCALL_PACK: 499,
      SOCIAL_ACCOUNT: 2999,
    };
    const unitPrice = addonPrices[dto.type] ?? 999;
    const amount = unitPrice * dto.quantity;
    const receipt = `addon_${candidateId}_${Date.now()}`;
    const order = await createRazorpayOrder(amount, receipt);

    return {
      orderId: order.id,
      amount,
      currency: 'INR',
      keyId: env.RAZORPAY_KEY_ID ?? 'rzp_test_placeholder',
      type: dto.type,
      quantity: dto.quantity,
    };
  },

  async handleWebhook(payload: string, signature: string) {
    const secret = env.RAZORPAY_WEBHOOK_SECRET;
    if (secret && !verifyRazorpayWebhook(payload, signature, secret)) {
      throw new ValidationError('Invalid webhook signature');
    }

    const event = JSON.parse(payload) as { event: string; payload: Record<string, unknown> };

    // Handle relevant webhook events
    if (event.event === 'payment.failed') {
      const paymentEntity = (event.payload as Record<string, { entity?: { payment_id?: string } }>)
        .payment?.entity;
      if (paymentEntity?.payment_id) {
        const invoice = await prisma.invoice.findFirst({
          where: { razorpayPaymentId: paymentEntity.payment_id },
        });
        if (invoice?.subscriptionId) {
          await prisma.subscription.update({
            where: { id: invoice.subscriptionId },
            data: { status: 'PAST_DUE' },
          });
        }
      }
    }

    return { processed: true };
  },

  async getAiCreditStatus(candidateId: string) {
    const subscription = await prisma.subscription.findUnique({
      where: { candidateId },
    });

    if (!subscription) return { limit: 0, used: 0, addonRemaining: 0, remaining: 0, totalAvailable: 0 };

    const [usage, addons] = await Promise.all([
      prisma.aiCreditLog.aggregate({
        where: {
          candidateId,
          success: true,
          createdAt: {
            gte: subscription.currentPeriodStart,
            lte: subscription.currentPeriodEnd,
          },
        },
        _sum: { creditsUsed: true },
      }),
      prisma.addOn.aggregate({
        where: {
          candidateId,
          type: AddonType.AI_TEXT_PACK,
          remaining: { gt: 0 },
          expiresAt: { gt: new Date() },
        },
        _sum: { remaining: true },
      }),
    ]);

    const used = usage._sum.creditsUsed || 0;
    const limit = AI_TEXT_LIMITS[subscription.planTier] || 0;
    const addonRemaining = addons._sum.remaining || 0;
    const totalAvailable = Math.max(0, limit - used) + addonRemaining;

    return {
      limit,
      used,
      addonRemaining,
      totalAvailable,
      totalCapacity: limit + addonRemaining,
    };
  },

  async listAiCreditLogs(
    candidateId: string,
    query: { page: number; limit: number; model?: string; generationType?: string },
  ) {
    const { page, limit, model, generationType } = query;
    const where: Prisma.AiCreditLogWhereInput = {
      candidateId,
      ...(model && { model: model as AiModel }),
      ...(generationType && { generationType: generationType as AiGenerationType }),
    };

    const [total, items] = await Promise.all([
      prisma.aiCreditLog.count({ where }),
      prisma.aiCreditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async listPurchasedAddOns(candidateId: string, query: { page: number; limit: number }) {
    const { page, limit } = query;
    const where = { candidateId };

    const [total, items] = await Promise.all([
      prisma.addOn.count({ where }),
      prisma.addOn.findMany({
        where,
        orderBy: { purchasedAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async exportAiCreditLogs(
    candidateId: string,
    query: { model?: string; generationType?: string },
  ): Promise<Readable> {
    const where: Prisma.AiCreditLogWhereInput = {
      candidateId,
      ...(query.model && { model: query.model as AiModel }),
      ...(query.generationType && { generationType: query.generationType as AiGenerationType }),
    };

    const stream = new Readable({
      read() {}, // No-op, data is pushed manually
    });

    const esc = (s: string | number | null) => `"${(s ?? '').toString().replace(/"/g, '""')}"`;

    const header =
      'ID,Time,Task,AI Model,Prompt,Language,Credits Used,Latency (ms),Status,Error Code\n';
    stream.push(header);

    // Use an IIFE to iterate over the database results in chunks
    (async () => {
      try {
        let lastId: string | undefined;
        const CHUNK_SIZE = 1000;

        while (true) {
          const logs = await prisma.aiCreditLog.findMany({
            where,
            orderBy: { id: 'asc' }, // Stable sort for cursor-based iteration
            take: CHUNK_SIZE,
            ...(lastId ? { skip: 1, cursor: { id: lastId } } : {}),
          });

          if (logs.length === 0) break;

          const rows = logs
            .map((log) =>
              [
                log.id,
                log.createdAt.toISOString(),
                log.generationType,
                log.model,
                esc(log.prompt),
                log.language ?? '',
                log.creditsUsed,
                log.latencyMs ?? '',
                log.success ? 'Success' : 'Failed',
                log.errorCode ?? '',
              ].join(','),
            )
            .join('\n') + '\n';

          stream.push(rows);
          lastId = logs[logs.length - 1]!.id;
          if (logs.length < CHUNK_SIZE) break;
        }
        stream.push(null); // End of stream
      } catch (err) {
        stream.destroy(err as Error);
      }
    })();

    return stream;
  },

  async generateInvoicePdf(candidateId: string, invoiceId: string): Promise<Readable> {
    const invoice = await prisma.invoice.findFirst({
      where: { id: invoiceId, candidateId },
      include: { candidate: true },
    });
    if (!invoice) throw new NotFoundError('Invoice');
    return PDFService.generateInvoice(invoice);
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // Downgrade — schedule plan change at end of billing cycle
  // ─────────────────────────────────────────────────────────────────────────────
  async downgradeSubscription(candidateId: string, targetPlan: PlanTier) {
    const sub = await prisma.subscription.findFirst({
      where: { candidateId, status: { in: ['ACTIVE', 'TRIALING'] } },
    });
    if (!sub) throw new NotFoundError('Active subscription');

    const currentRank: Record<string, number> = {
      PLAN_5: 5, PLAN_4: 4, PLAN_3: 3, PLAN_2: 2, PLAN_1: 1, PROFILE_BUILDER: 0, DORMANT: -1,
    };
    if ((currentRank[targetPlan] ?? 0) >= (currentRank[sub.planTier] ?? 0)) {
      throw new ValidationError('Target plan must be lower than the current plan');
    }

    // Persist pending downgrade in Redis so a webhook/cron can apply it at period end
    await redis.set(
      `downgrade:${sub.id}`,
      { candidateId, targetPlan },
      { ex: Math.ceil((sub.currentPeriodEnd.getTime() - Date.now()) / 1000) + 86400 },
    );

    // Cancel Razorpay subscription at period end (if managed via Razorpay)
    if (sub.razorpaySubId && env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET) {
      const auth = Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString('base64');
      await fetch(`https://api.razorpay.com/v1/subscriptions/${sub.razorpaySubId}/cancel`, {
        method: 'POST',
        headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ cancel_at_cycle_end: 1 }),
      }).catch((err) => logger.error({ err }, 'Razorpay subscription cancel-at-end failed'));
    }

    return prisma.subscription.update({
      where: { id: sub.id },
      data: { cancelAtPeriodEnd: true },
    });
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // Cancel — mark subscription cancelled; access continues until period end
  // ─────────────────────────────────────────────────────────────────────────────
  async cancelSubscription(candidateId: string, reason: string) {
    const sub = await prisma.subscription.findFirst({
      where: { candidateId, status: { in: ['ACTIVE', 'TRIALING', 'PAST_DUE'] } },
    });
    if (!sub) throw new NotFoundError('Active subscription');
    if (sub.cancelledAt) throw new ValidationError('Subscription is already cancelled');

    // Schedule cancellation at period end: mark cancelAtPeriodEnd and record cancelledAt timestamp.
    // Do NOT flip `status` to CANCELLED immediately so access remains until period end.
    const updated = await prisma.subscription.update({
      where: { id: sub.id },
      data: {
        cancelAtPeriodEnd: true,
        cancelledAt: new Date(),
      },
    });

    // Send cancellation email to the candidate owner (non-blocking)
    prisma.candidate
      .findUnique({
        where: { id: candidateId },
        include: { users: { where: { role: 'CANDIDATE' }, take: 1 } },
      })
      .then((cand) => {
        const email = cand?.users[0]?.email;
        if (email) {
          sendCancellationEmail(email, sub.planTier, sub.currentPeriodEnd).catch((err) =>
            logger.error({ err }, 'Cancellation email failed'),
          );
        }
      })
      .catch((err) => logger.error({ err, reason }, 'Cancel sub email lookup failed'));

    // Trigger outbound webhook for Plan 4+ partners
    OutboundWebhookService.dispatch(candidateId, 'subscription.cancelled', updated).catch(err => {
      logger.error({ err, candidateId }, 'Failed to dispatch subscription.cancelled webhook');
    });

    return updated;
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // Extend — SUPER_ADMIN: push currentPeriodEnd forward by N months
  // ─────────────────────────────────────────────────────────────────────────────
  async extendSubscription(
    subscriptionId: string,
    months: number,
    reason: string,
    adminUserId: string,
    adminCandidateId: string,
  ) {
    const sub = await prisma.subscription.findUnique({ where: { id: subscriptionId } });
    if (!sub) throw new NotFoundError('Subscription');

    const newEnd = new Date(sub.currentPeriodEnd);
    newEnd.setMonth(newEnd.getMonth() + months);

    const [updated] = await prisma.$transaction([
      prisma.subscription.update({
        where: { id: subscriptionId },
        data: {
          currentPeriodEnd: newEnd,
          cancelAtPeriodEnd: false,
          cancelledAt: null,
          status: sub.status === 'CANCELLED' ? 'ACTIVE' : sub.status,
        },
      }),
      prisma.auditLog.create({
        data: {
          userId: adminUserId,
          candidateId: adminCandidateId,
          action: 'SUBSCRIPTION_EXTEND',
          resource: 'subscription',
          resourceId: subscriptionId,
          metadata: { months, reason, targetCandidateId: sub.candidateId } as Prisma.InputJsonValue,
          statusCode: 200,
        },
      }),
    ]);

    // Trigger outbound webhook for Plan 4+ partners
    OutboundWebhookService.dispatch(sub.candidateId, 'subscription.renewed', updated).catch(err => {
      logger.error({ err, candidateId: sub.candidateId }, 'Failed to dispatch subscription.renewed webhook');
    });

    return updated;
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // Refund — 48-hour eligibility check then Razorpay refund
  // ─────────────────────────────────────────────────────────────────────────────
  async requestRefund(candidateId: string) {
    const sub = await prisma.subscription.findUnique({ where: { candidateId } });
    if (!sub) throw new NotFoundError('Subscription');

    // Eligibility: subscription must be ≤ 48 hours old
    const ageHours = (Date.now() - sub.createdAt.getTime()) / 3_600_000;
    if (ageHours > 48) {
      throw new AuthorizationError(
        'Refund window has expired. Refunds are only available within 48 hours of subscription.',
      );
    }

    // Eligibility: no PUBLISHED content in the period
    const publishedCount = await prisma.publishJob.count({
      where: {
        candidateId,
        status: 'PUBLISHED',
        publishedAt: { gte: sub.createdAt },
      },
    });
    if (publishedCount > 0) {
      throw new AuthorizationError(
        'Refund not eligible: published content exists during this subscription period.',
      );
    }

    // Find the most recent paid invoice
    const invoice = await prisma.invoice.findFirst({
      where: { candidateId, subscriptionId: sub.id, status: 'PAID' },
      orderBy: { createdAt: 'desc' },
    });
    if (!invoice?.razorpayPaymentId) {
      throw new ValidationError('No paid invoice found for this subscription');
    }

    // Call Razorpay refund API
    let razorpayRefundId: string | null = null;
    if (env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET) {
      const auth = Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString('base64');
      const resp = await fetch(
        `https://api.razorpay.com/v1/payments/${invoice.razorpayPaymentId}/refund`,
        {
          method: 'POST',
          headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: invoice.amountPaid,
            notes: { reason: 'Customer requested refund within 48-hour window' },
          }),
        },
      );
      if (!resp.ok) {
        const body = await resp.text();
        throw new ExternalServiceError('Razorpay', `Refund failed: ${body}`);
      }
      const refundData = await (resp.json() as Promise<{ id: string }>);
      razorpayRefundId = refundData.id;
    }

    // Update invoice + subscription atomically
    await prisma.$transaction([
      prisma.invoice.update({ where: { id: invoice.id }, data: { status: 'VOID' } }),
      prisma.subscription.update({
        where: { id: sub.id },
        data: { status: 'CANCELLED', cancelledAt: new Date() },
      }),
    ]);

    return {
      refundId: razorpayRefundId ?? 'dev_refund',
      amountRefunded: invoice.amountPaid,
      currency: invoice.currency,
      invoiceId: invoice.id,
    };
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // Commissions — field staff referral commission history (stub, schema TBD)
  // ─────────────────────────────────────────────────────────────────────────────
  async listCommissions(_userId: string, query: { page: number; limit: number }) {
    // Commission model not yet in schema — return empty paginated response
    return {
      items: [] as { month: string; amount: number; type: string; status: string }[],
      meta: buildPaginationMeta(0, query.page, query.limit),
      note: 'Commission tracking will be available once the commissions schema is migrated.',
    };
  },

  async sendInvoiceNotification(candidateId: string, invoice: any): Promise<void> {
    try {
      const candidate = await prisma.candidate.findUnique({
        where: { id: candidateId },
        include: { users: { where: { role: 'CANDIDATE' }, take: 1 } },
      });

      const email = candidate?.users[0]?.email;
      if (!email || !candidate) return;

      const fullInvoice = { ...invoice, candidate };
      const pdfStream = await PDFService.generateInvoice(fullInvoice);

      await EmailService.sendInvoiceEmail(email, pdfStream, invoice.number);
    } catch (error) {
      logger.error({ error, candidateId, invoiceNumber: invoice.number }, 'Invoice notification flow failed');
    }
  },
};
