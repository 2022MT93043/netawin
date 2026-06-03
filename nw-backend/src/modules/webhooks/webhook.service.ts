import crypto from 'node:crypto';
import type { KycStatus, PublishStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { verifyRazorpayWebhook } from '../../utils/crypto';
import { logger } from '../../utils/logger';

// ── Signature helpers ─────────────────────────────────────────────────────────

function hmacSha256Hex(body: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(body).digest('hex');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

// ── Razorpay ──────────────────────────────────────────────────────────────────

interface RazorpayWebhookEvent {
  event: string;
  payload: {
    payment?: { entity?: Record<string, unknown> };
    subscription?: { entity?: Record<string, unknown> };
    refund?: { entity?: Record<string, unknown> };
  };
}

export const WebhookService = {
  async handleRazorpay(rawBody: string, signature: string) {
    const secret = env.RAZORPAY_WEBHOOK_SECRET;
    if (secret && !verifyRazorpayWebhook(rawBody, signature, secret)) {
      return { verified: false };
    }

    let event: RazorpayWebhookEvent;
    try {
      event = JSON.parse(rawBody) as RazorpayWebhookEvent;
    } catch {
      logger.warn('Razorpay webhook: invalid JSON body');
      return { verified: true, processed: false };
    }

    try {
      switch (event.event) {
        case 'payment.captured':
          await handlePaymentCaptured(event.payload);
          break;
        case 'payment.failed':
          await handlePaymentFailed(event.payload);
          break;
        case 'refund.created':
          await handleRefundCreated(event.payload);
          break;
        case 'subscription.charged':
          await handleSubscriptionCharged(event.payload);
          break;
        case 'subscription.cancelled':
          await handleSubscriptionCancelled(event.payload);
          break;
        default:
          logger.debug({ event: event.event }, 'Razorpay webhook: unhandled event');
      }
    } catch (err) {
      logger.error({ err, event: event.event }, 'Razorpay webhook handler error');
    }

    return { verified: true, processed: true };
  },

  // ── Meta / Facebook ──────────────────────────────────────────────────────────

  async handleMeta(rawBody: string, hubSignature: string) {
    const secret = env.META_APP_SECRET ?? env.FACEBOOK_APP_SECRET;
    if (secret) {
      const expected = `sha256=${hmacSha256Hex(rawBody, secret)}`;
      if (!timingSafeEqual(expected, hubSignature)) {
        return { verified: false };
      }
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return { verified: true, processed: false };
    }

    const object = payload.object as string | undefined;

    // Page deauthorize — user revoked app permissions
    if (object === 'user' || (payload.entry as unknown[])?.length) {
      const entries = (payload.entry as Array<Record<string, unknown>>) ?? [];
      for (const entry of entries) {
        const changes = (entry.changes as Array<Record<string, unknown>>) ?? [];
        for (const change of changes) {
          if (change.field === 'deauthorize') {
            logger.info({ entry: entry.id }, 'Meta: page deauthorized');
          }
        }
      }
    }

    // GDPR data deletion callback
    if (payload.object === 'user' && (payload as Record<string, unknown>).type === 'data_deletion') {
      const uid = (payload as Record<string, { user_id?: string }>).user?.user_id;
      if (uid) {
        // Mark candidate's connected social data for deletion
        await prisma.channelConfig.updateMany({
          where: { accountId: uid },
          data: { accessToken: 'GDPR_DELETION_QUEUED' },
        });
        logger.info({ uid }, 'Meta GDPR: marked social data for deletion');
      }
    }

    return { verified: true, processed: true };
  },

  // ── WhatsApp (360dialog) ──────────────────────────────────────────────────────

  async handleWhatsApp(rawBody: string, signature: string) {
    const secret = env.WHATSAPP_WEBHOOK_SECRET;
    if (secret) {
      const expected = hmacSha256Hex(rawBody, secret);
      if (!timingSafeEqual(expected, signature)) {
        return { verified: false };
      }
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return { verified: true, processed: false };
    }

    const statuses = (payload.statuses as Array<Record<string, unknown>>) ?? [];
    const messages = (payload.messages as Array<Record<string, unknown>>) ?? [];

    // Delivery status updates → update publish_jobs.status
    for (const status of statuses) {
      const externalId = status.id as string | undefined;
      const deliveryStatus = status.status as string | undefined;
      if (!externalId || !deliveryStatus) continue;

      const mappedStatus = mapWhatsAppStatus(deliveryStatus);
      if (mappedStatus) {
        await prisma.publishJob.updateMany({
          where: { externalId },
          data: { status: mappedStatus as PublishStatus },
        });
      }
    }

    // Incoming voter replies → log to whatsapp_messages
    for (const msg of messages) {
      const from = msg.from as string | undefined;
      const msgId = msg.id as string | undefined;
      if (!from || !msgId) continue;

      const text = (msg.text as Record<string, string> | undefined)?.body;

      // Try to associate with a candidate via voter phone
      const voter = await prisma.voter.findFirst({
        where: { phone: from },
        select: { candidateId: true },
      });

      await prisma.whatsAppMessage.upsert({
        where: { messageId: msgId },
        create: {
          phone: from,
          messageId: msgId,
          direction: 'inbound',
          body: text,
          status: 'received',
          candidateId: voter?.candidateId ?? null,
          rawPayload: msg as object,
        },
        update: {},
      });
    }

    return { verified: true, processed: true };
  },

  // ── SMS (MSG91) ────────────────────────────────────────────────────────────────

  async handleSms(rawBody: string, token: string) {
    const secret = env.MSG91_WEBHOOK_SECRET;
    if (secret && !timingSafeEqual(secret, token)) {
      return { verified: false };
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return { verified: true, processed: false };
    }

    const reports = (payload.reports as Array<Record<string, unknown>>) ?? [payload];

    for (const report of reports) {
      const externalId = (report.requestId ?? report.request_id) as string | undefined;
      const status = (report.status ?? report.deliveryStatus) as string | undefined;
      const phone = (report.mobile ?? report.phone) as string | undefined;

      // Delivery receipt → update publish job status
      if (externalId && status) {
        const mappedStatus = mapSmsStatus(status);
        if (mappedStatus) {
          await prisma.publishJob.updateMany({
            where: { externalId },
            data: { status: mappedStatus as PublishStatus },
          });
        }
      }

      // DND rejection → mark voter phone as dndBlocked
      if (phone && (status === 'NDNC' || status === 'DND' || status === 'DNDBLOCKED')) {
        await prisma.voter.updateMany({
          where: { phone },
          data: { dndBlocked: true },
        });
        logger.info({ phone }, 'SMS: voter marked DND blocked');
      }
    }

    return { verified: true, processed: true };
  },

  // ── KYC (Digio / HyperVerge) ──────────────────────────────────────────────────

  async handleKyc(rawBody: string, signature: string) {
    const secret = env.KYC_WEBHOOK_SECRET;
    if (secret) {
      const expected = hmacSha256Hex(rawBody, secret);
      if (!timingSafeEqual(expected, signature)) {
        return { verified: false };
      }
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return { verified: true, processed: false };
    }

    // Normalise across Digio and HyperVerge payload shapes
    const eventType = (payload.event ?? payload.status) as string | undefined;
    const userId = (payload.user_id ?? payload.userId ?? payload.reference_id) as string | undefined;

    if (!userId) {
      logger.warn('KYC webhook: missing user identifier');
      return { verified: true, processed: false };
    }

    const user = await prisma.user.findFirst({
      where: { OR: [{ id: userId }, { supabaseUid: userId }] },
      select: { id: true, candidateId: true, fullName: true },
    });

    if (!user) {
      logger.warn({ userId }, 'KYC webhook: user not found');
      return { verified: true, processed: false };
    }

    const isApproved =
      eventType === 'kyc_session_completed' ||
      eventType === 'documents_approved' ||
      eventType === 'APPROVED' ||
      eventType === 'SUCCESS';

    const isRejected =
      eventType === 'documents_rejected' ||
      eventType === 'REJECTED' ||
      eventType === 'FAILED';

    if (isApproved) {
      await prisma.user.update({
        where: { id: user.id },
        data: { kycStatus: 'APPROVED' as KycStatus },
      });
      const approvalNotificationBase = {
        userId: user.id,
        type: 'KYC_VERIFIED' as const,
        title: 'KYC Verification Approved',
        body: `Your identity verification has been approved. Welcome aboard, ${user.fullName}!`,
      };
      if (user.candidateId) {
        await prisma.notification.create({
          data: { ...approvalNotificationBase, candidateId: user.candidateId },
        });
      }
      logger.info({ userId: user.id }, 'KYC approved');
    } else if (isRejected) {
      const reason = (payload.reason ?? payload.remarks) as string | undefined;
      await prisma.user.update({
        where: { id: user.id },
        data: { kycStatus: 'REJECTED' as KycStatus },
      });
      const rejectionNotificationBase = {
        userId: user.id,
        type: 'KYC_REJECTED' as const,
        title: 'KYC Verification Rejected',
        body: reason
          ? `Your KYC was rejected: ${reason}. Please re-submit your documents.`
          : 'Your KYC verification was rejected. Please re-submit your documents.',
      };
      if (user.candidateId) {
        await prisma.notification.create({
          data: { ...rejectionNotificationBase, candidateId: user.candidateId },
        });
      }
      logger.info({ userId: user.id }, 'KYC rejected');
    }

    return { verified: true, processed: true };
  },
};

// ── Private helpers ────────────────────────────────────────────────────────────

async function handlePaymentCaptured(payload: RazorpayWebhookEvent['payload']) {
  const entity = payload.payment?.entity as Record<string, unknown> | undefined;
  const paymentId = entity?.id as string | undefined;
  if (!paymentId) return;

  await prisma.invoice.updateMany({
    where: { razorpayPaymentId: paymentId },
    data: { status: 'PAID', paidAt: new Date(), amountPaid: (entity?.amount as number) ?? 0 },
  });
}

async function handlePaymentFailed(payload: RazorpayWebhookEvent['payload']) {
  const entity = payload.payment?.entity as Record<string, unknown> | undefined;
  const paymentId = entity?.id as string | undefined;
  if (!paymentId) return;

  const invoice = await prisma.invoice.findFirst({ where: { razorpayPaymentId: paymentId } });
  if (invoice?.subscriptionId) {
    await prisma.subscription.update({
      where: { id: invoice.subscriptionId },
      data: { status: 'PAST_DUE' },
    });
  }
}

async function handleRefundCreated(payload: RazorpayWebhookEvent['payload']) {
  const entity = payload.refund?.entity as Record<string, unknown> | undefined;
  const paymentId = entity?.payment_id as string | undefined;
  if (!paymentId) return;

  // Void the associated invoice
  await prisma.invoice.updateMany({
    where: { razorpayPaymentId: paymentId },
    data: { status: 'VOID' },
  });
  logger.info({ paymentId }, 'Razorpay: refund created, invoice voided');
}

async function handleSubscriptionCharged(payload: RazorpayWebhookEvent['payload']) {
  const subEntity = payload.subscription?.entity as Record<string, unknown> | undefined;
  const payEntity = payload.payment?.entity as Record<string, unknown> | undefined;
  const razorpaySubId = subEntity?.id as string | undefined;
  const paymentId = payEntity?.id as string | undefined;
  const amount = (payEntity?.amount as number) ?? 0;

  if (!razorpaySubId) return;

  const subscription = await prisma.subscription.findFirst({ where: { razorpaySubId } });
  if (!subscription) {
    logger.warn({ razorpaySubId }, 'Razorpay subscription.charged: subscription not found');
    return;
  }

  const now = new Date();
  const newPeriodEnd = new Date(subscription.currentPeriodEnd);
  newPeriodEnd.setDate(newPeriodEnd.getDate() + 30);

  // Generate invoice number
  const invoiceNumber = `INV-${Date.now()}`;

  await prisma.$transaction([
    prisma.invoice.create({
      data: {
        candidateId: subscription.candidateId,
        subscriptionId: subscription.id,
        razorpayPaymentId: paymentId,
        number: invoiceNumber,
        status: 'PAID',
        description: `Subscription renewal — ${subscription.planTier}`,
        amountDue: amount,
        amountPaid: amount,
        currency: subscription.currency,
        lineItems: [{ description: 'Monthly subscription', amount }],
        paidAt: now,
      },
    }),
    prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: 'ACTIVE',
        currentPeriodStart: now,
        currentPeriodEnd: newPeriodEnd,
      },
    }),
  ]);

  logger.info({ subscriptionId: subscription.id }, 'Razorpay: subscription charged, period extended');
}

async function handleSubscriptionCancelled(payload: RazorpayWebhookEvent['payload']) {
  const subEntity = payload.subscription?.entity as Record<string, unknown> | undefined;
  const razorpaySubId = subEntity?.id as string | undefined;
  if (!razorpaySubId) return;

  await prisma.subscription.updateMany({
    where: { razorpaySubId },
    data: { status: 'CANCELLED', cancelledAt: new Date() },
  });
  logger.info({ razorpaySubId }, 'Razorpay: subscription cancelled');
}

function mapWhatsAppStatus(status: string): string | null {
  switch (status) {
    case 'sent': return 'SCHEDULED';
    case 'delivered': return 'PUBLISHED';
    case 'read': return 'PUBLISHED';
    case 'failed': return 'FAILED';
    default: return null;
  }
}

function mapSmsStatus(status: string): string | null {
  switch (status.toUpperCase()) {
    case 'DELIVERED': return 'PUBLISHED';
    case 'FAILED':
    case 'REJECTED': return 'FAILED';
    default: return null;
  }
}
