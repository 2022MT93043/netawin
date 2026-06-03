import { Router } from 'express';
import { AdminController } from './admin.controller';
import { authenticate } from '../../middleware/auth';
import { requireMinRole } from '../../middleware/rbac';

const router = Router();
// All admin routes require authentication — no tenancy middleware (cross-tenant by design)
router.use(authenticate);

// SUPER_ADMIN only
router.get('/stats', requireMinRole('SUPER_ADMIN'), AdminController.platformStats);
router.get('/candidates', requireMinRole('SUPER_ADMIN'), AdminController.listCandidates);
router.get('/candidates/:id', requireMinRole('SUPER_ADMIN'), AdminController.getCandidate);
router.post('/candidates/:id/suspend', requireMinRole('SUPER_ADMIN'), AdminController.suspendCandidate);
router.post('/candidates/:id/reinstate', requireMinRole('SUPER_ADMIN'), AdminController.reinstateCandidate);
router.get('/users', requireMinRole('SUPER_ADMIN'), AdminController.listUsers);
router.post('/candidates/:id/impersonate', requireMinRole('SUPER_ADMIN'), AdminController.impersonateCandidate);
router.get('/feature-flags', requireMinRole('SUPER_ADMIN'), AdminController.listFeatureFlags);
router.put('/feature-flags/:key', requireMinRole('SUPER_ADMIN'), AdminController.setFeatureFlag);
router.get('/at-risk-areas', requireMinRole('SUPER_ADMIN'), AdminController.getAtRiskAreas);

// OPS-level (platform operators) and above: moderation and credits
router.get('/moderation', requireMinRole('CAMPAIGN_MANAGER'), AdminController.getModerationQueue);
router.post('/moderation/:id/action', requireMinRole('CAMPAIGN_MANAGER'), AdminController.moderationAction);
// HLD §6.9 canonical aliases
router.get('/moderation-queue', requireMinRole('CAMPAIGN_MANAGER'), AdminController.getModerationQueue);
router.post('/moderation-queue/:id/action', requireMinRole('CAMPAIGN_MANAGER'), AdminController.moderationAction);
router.post('/candidates/:id/goodwill-credits', requireMinRole('CAMPAIGN_MANAGER'), AdminController.grantGoodwillCredits);
// HLD §6.9: POST /candidates/:id/credits — maps ai_credits|sms → AddOn types
router.post('/candidates/:id/credits', requireMinRole('CAMPAIGN_MANAGER'), AdminController.grantCredits);

export default router;
