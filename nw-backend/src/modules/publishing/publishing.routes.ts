import { Router } from 'express';
import { PublishingController } from './publishing.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';
import { requireMinRole } from '../../middleware/rbac';
import { bulkSendLimiter } from '../../middleware/rateLimiter';
import { idempotencyKeyMiddleware } from '../../middleware/idempotency';

const router = Router();
router.use(authenticate, enforceTenancy);

// Static paths must come before /:id to avoid route collision

// Channel config
router.get('/channels', PublishingController.listChannels);
router.post('/channels', requireMinRole('CAMPAIGN_MANAGER'), PublishingController.connectChannel);
router.delete(
  '/channels/:channel',
  requireMinRole('CAMPAIGN_MANAGER'),
  PublishingController.disconnectChannel,
);

// Broadcast lists
router.get('/broadcast-lists', PublishingController.listBroadcastLists);
router.post(
  '/broadcast-lists',
  requireMinRole('CAMPAIGN_MANAGER'),
  PublishingController.createBroadcastList,
);
router.delete(
  '/broadcast-lists/:id',
  requireMinRole('CAMPAIGN_MANAGER'),
  PublishingController.deleteBroadcastList,
);

// Publish jobs — bulk SMS/WhatsApp broadcasts are throttled to 5/hour per user
router.post('/', requireMinRole('CAMPAIGN_MANAGER'), bulkSendLimiter, idempotencyKeyMiddleware, PublishingController.schedule);
router.get('/', PublishingController.listJobs);
router.get('/:id', PublishingController.getJob);
router.post('/:id/cancel', requireMinRole('CAMPAIGN_MANAGER'), PublishingController.cancelJob);

export default router;
