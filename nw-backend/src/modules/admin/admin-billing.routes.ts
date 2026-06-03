import { Router } from 'express';
import { AdminBillingController } from './admin-billing.controller';
import { authenticate } from '../../middleware/auth';
import { requireMinRole } from '../../middleware/rbac';

const router = Router();

// All billing administration routes require authenticated SUPER_ADMIN privileges
router.use(authenticate, requireMinRole('SUPER_ADMIN'));

router.get('/features', AdminBillingController.listFeatures);
router.post('/features', AdminBillingController.upsertFeature);
router.patch('/features/reorder', AdminBillingController.reorderFeatures);
router.delete('/features/:id', AdminBillingController.deleteFeature);

export default router;