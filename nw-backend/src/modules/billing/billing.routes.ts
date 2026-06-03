import express, { Router } from 'express';
import { BillingController } from './billing.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';
import { requireMinRole } from '../../middleware/rbac';
import { idempotencyKeyMiddleware } from '../../middleware/idempotency';

const router = Router();

// Webhook must receive raw body — mounted before auth middleware
router.post('/webhook', express.raw({ type: 'application/json' }), BillingController.webhook);

// Public access for pricing plan discovery
router.get('/plans', BillingController.listPlans);

// SUPER_ADMIN extend — bypass enforceTenancy so it can operate on any subscription
router.post(
  '/subscriptions/:id/extend',
  authenticate,
  requireMinRole('SUPER_ADMIN'),
  BillingController.extendSubscription,
);

router.use(authenticate, enforceTenancy);

router.get('/plan-features', BillingController.listPlanFeatures);
router.get('/subscription', BillingController.getSubscription);
router.get('/ai-credits', BillingController.getAiCredits);
router.get('/ai-logs', BillingController.listAiCreditLogs);
router.get('/ai-logs/export', BillingController.exportAiCreditLogs);
router.get('/addons', BillingController.listAddOns);
router.post('/subscription/order', idempotencyKeyMiddleware, BillingController.createUpgradeOrder);
router.post('/subscription/verify', BillingController.verifyUpgrade);
router.get('/invoices', BillingController.listInvoices);
router.get('/invoices/:id/download', BillingController.downloadInvoice);
router.post('/addons/order', idempotencyKeyMiddleware, BillingController.purchaseAddon);
router.post('/addons/verify', BillingController.verifyAddonPayment);

// Subscription lifecycle
router.post('/subscriptions/:id/downgrade', BillingController.downgradeSubscription);
router.post('/subscriptions/:id/cancel', BillingController.cancelSubscription);

// Refunds
router.post('/refunds', BillingController.requestRefund);

// Commissions (field staff)
router.get('/commissions', BillingController.listCommissions);

export default router;
