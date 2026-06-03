import express, { Router } from 'express';
import { WebhookController } from './webhook.controller';
import { DigioWebhookController } from './digio.webhook.controller';
import { Msg91WebhookController } from './msg91.webhook.controller';

const router = Router();

// Razorpay — raw body required for HMAC verification
router.post('/razorpay', express.raw({ type: '*/*' }), WebhookController.razorpay);

// Meta / Facebook — GET for hub challenge, POST for events
router.get('/meta', WebhookController.meta);
router.post('/meta', WebhookController.meta);

// WhatsApp (360dialog)
router.post('/whatsapp', WebhookController.whatsapp);

// SMS — unified handler (MSG91 via WebhookService)
router.post('/sms', WebhookController.sms);

// KYC — unified handler (Digio + HyperVerge)
router.post('/kyc', WebhookController.kyc);

// Legacy per-provider routes (kept for backward compatibility)
router.post('/digio', DigioWebhookController.handle);
router.post('/msg91', Msg91WebhookController.handle);

export default router;