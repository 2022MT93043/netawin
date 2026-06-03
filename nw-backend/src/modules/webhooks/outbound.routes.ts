import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { OutboundWebhookController } from './outbound.controller';

const router = Router();

// All outbound webhook endpoints require authentication
// and access is restricted to Plan 4+ partners
router.use(authenticate);

/**
 * GET /api/v1/webhooks/subscriptions
 * List all webhook subscriptions for the authenticated candidate
 */
router.get('/', OutboundWebhookController.listSubscriptions);

/**
 * POST /api/v1/webhooks/subscriptions
 * Create a new webhook subscription
 * Body: { targetUrl: string, events: string[] }
 */
router.post('/', OutboundWebhookController.createSubscription);

/**
 * DELETE /api/v1/webhooks/subscriptions/:id
 * Delete a webhook subscription by ID
 */
router.delete('/:id', OutboundWebhookController.deleteSubscription);

/**
 * GET /api/v1/webhooks/subscriptions/:id/logs
 * Get delivery logs for a specific webhook subscription (last 50)
 */
router.get('/:id/logs', OutboundWebhookController.getLogs);

/**
 * POST /api/v1/webhooks/subscriptions/:id/dlq/replay
 * Replay a failed webhook delivery from the DLQ
 * Body: { dlqKey: string }
 */
router.post('/:id/dlq/replay', OutboundWebhookController.replayDlq);

export default router;
