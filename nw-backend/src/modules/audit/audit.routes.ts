import { Router } from 'express';
import { AuditController } from './audit.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';
import { requireMinRole } from '../../middleware/rbac';

const router = Router();
router.use(authenticate, enforceTenancy);

router.get('/', requireMinRole('CAMPAIGN_MANAGER'), AuditController.list);

export default router;
