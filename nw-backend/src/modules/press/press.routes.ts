import { Router } from 'express';
import { PressController } from './press.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';
import { requireMinRole } from '../../middleware/rbac';
import { UserRole } from '@prisma/client';

const router = Router();

router.use(authenticate, enforceTenancy);

// Press Releases
router.get('/releases', PressController.listReleases);
router.post('/releases', requireMinRole(UserRole.CAMPAIGN_MANAGER), PressController.createRelease);
router.get('/releases/:id', PressController.getRelease);
router.put('/releases/:id', requireMinRole(UserRole.CAMPAIGN_MANAGER), PressController.updateRelease);
router.delete('/releases/:id', requireMinRole(UserRole.CAMPAIGN_MANAGER), PressController.deleteRelease);
router.post('/releases/:id/publish', requireMinRole(UserRole.CAMPAIGN_MANAGER), PressController.publishRelease);

// Media Clippings
router.get('/clippings', PressController.listClippings);
router.post('/clippings', requireMinRole(UserRole.CAMPAIGN_MANAGER), PressController.createClipping);
router.delete('/clippings/:id', requireMinRole(UserRole.CAMPAIGN_MANAGER), PressController.deleteClipping);

export default router;