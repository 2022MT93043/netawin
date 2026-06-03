import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { BillingService } from './billing.service';
import { WebhookService } from '../webhooks/webhook.service';
import {
  CreateSubscriptionOrderSchema,
  VerifySubscriptionPaymentSchema,
  PurchaseAddonSchema,
  PaginationSchema,
  PlanTierSchema,
} from '../../utils/validators';
import { sendSuccess, sendCreated } from '../../utils/response';
import type { PlanTier } from '@prisma/client';

export const BillingController = {
  async getSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const sub = await BillingService.getCurrentSubscription(req.tenantId!);
      sendSuccess(res, sub);
    } catch (err) {
      next(err);
    }
  },

  async createUpgradeOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { planTier } = CreateSubscriptionOrderSchema.parse(req.body);
      const order = await BillingService.createUpgradeOrder(req.tenantId!, planTier as PlanTier);
      sendCreated(res, order);
    } catch (err) {
      next(err);
    }
  },

  async verifyUpgrade(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = VerifySubscriptionPaymentSchema.parse(req.body);
      const sub = await BillingService.verifyAndApplyUpgrade(req.tenantId!, {
        ...dto,
        planTier: dto.planTier as PlanTier,
      });
      sendSuccess(res, sub);
    } catch (err) {
      next(err);
    }
  },

  async listInvoices(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = PaginationSchema.parse(req.query);
      const result = await BillingService.listInvoices(req.tenantId!, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) {
      next(err);
    }
  },

  async purchaseAddon(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = PurchaseAddonSchema.parse(req.body);
      const order = await BillingService.purchaseAddon(req.tenantId!, dto);
      sendCreated(res, order);
    } catch (err) {
      next(err);
    }
  },

  async verifyAddonPayment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Note: In a production scenario, you would use a Zod schema to validate these fields
      const result = await BillingService.verifyAddonPayment(req.tenantId!, req.body);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  },

  async webhook(req: Request, res: Response): Promise<void> {
    const signature = (req.headers['x-razorpay-signature'] as string) ?? '';
    const rawBody = req.body instanceof Buffer ? req.body.toString('utf8') : JSON.stringify(req.body);

    const result = await WebhookService.handleRazorpay(rawBody, signature).catch(() => ({ verified: true, processed: false }));

    if (!result.verified) {
      res.status(401).json({ error: 'Invalid signature' });
      return;
    }
    res.status(200).json({ ok: true });
  },

  async getAiCredits(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await BillingService.getAiCreditStatus(req.tenantId!);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async listAiCreditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = PaginationSchema.parse(req.query);
      const { model, generationType } = req.query as Record<string, string>;
      const result = await BillingService.listAiCreditLogs(req.tenantId!, {
        ...query,
        model,
        generationType,
      });
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) {
      next(err);
    }
  },

  async listAddOns(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = PaginationSchema.parse(req.query);
      const result = await BillingService.listPurchasedAddOns(req.tenantId!, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) {
      next(err);
    }
  },

  async exportAiCreditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { model, generationType } = req.query as Record<string, string>;
      const stream = await BillingService.exportAiCreditLogs(req.tenantId!, {
        model,
        generationType,
      });

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="ai-usage-${Date.now()}.csv"`);
      res.write('\ufeff'); // UTF-8 BOM for Excel compatibility
      stream.pipe(res);
    } catch (err) {
      next(err);
    }
  },

  async downloadInvoice(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stream = await BillingService.generateInvoicePdf(req.tenantId!, req.params.id!);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="invoice-${req.params.id}.pdf"`);
      stream.pipe(res);
    } catch (err) {
      next(err);
    }
  },

  async listPlans(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const plans = await BillingService.listPlans();
      sendSuccess(res, plans);
    } catch (err) {
      next(err);
    }
  },

  async listPlanFeatures(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const features = await BillingService.listPlanFeatures();
      sendSuccess(res, features);
    } catch (err) {
      next(err);
    }
  },

  // POST /billing/subscriptions/:id/downgrade
  async downgradeSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { planTier } = z.object({ planTier: PlanTierSchema }).parse(req.body);
      const sub = await BillingService.downgradeSubscription(req.tenantId!, planTier as PlanTier);
      sendSuccess(res, sub);
    } catch (err) {
      next(err);
    }
  },

  // POST /billing/subscriptions/:id/cancel
  async cancelSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { reason } = z.object({ reason: z.string().min(1).max(500) }).parse(req.body);
      const sub = await BillingService.cancelSubscription(req.tenantId!, reason);
      sendSuccess(res, sub);
    } catch (err) {
      next(err);
    }
  },

  // POST /billing/subscriptions/:id/extend  (SUPER_ADMIN only)
  async extendSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { months, reason } = z
        .object({ months: z.number().int().min(1).max(24), reason: z.string().min(1).max(500) })
        .parse(req.body);
      const sub = await BillingService.extendSubscription(
        req.params.id!,
        months,
        reason,
        req.user!.sub,
        req.user!.candidateId,
      );
      sendSuccess(res, sub);
    } catch (err) {
      next(err);
    }
  },

  // POST /billing/refunds
  async requestRefund(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await BillingService.requestRefund(req.tenantId!);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  },

  // GET /billing/commissions
  async listCommissions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = PaginationSchema.parse(req.query);
      const result = await BillingService.listCommissions(req.user!.sub, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) {
      next(err);
    }
  },
};
