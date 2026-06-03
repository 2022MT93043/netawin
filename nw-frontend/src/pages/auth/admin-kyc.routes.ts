import { Router } from 'express';
import { AdminKycController } from './admin-kyc.controller';
import { authenticate } from '../../middleware/auth';
import { requireMinRole } from '../../middleware/rbac';

const router = Router();

router.use(authenticate, requireMinRole('SUPER_ADMIN'));

router.get('/', AdminKycController.listRequests);
router.get('/:userId/documents', AdminKycController.getDocuments);
router.patch('/:userId', AdminKycController.updateStatus);

export default router;