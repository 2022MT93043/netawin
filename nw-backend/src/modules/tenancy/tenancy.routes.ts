import { Router } from 'express';
import { TenancyController } from './tenancy.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';
import { requireMinRole } from '../../middleware/rbac';

const router = Router();
router.use(authenticate, enforceTenancy);

// Candidate profile
router.get('/profile', TenancyController.getProfile);
router.put('/profile', requireMinRole('CANDIDATE'), TenancyController.updateProfile);

// Team management
router.get('/team', TenancyController.listTeam);
router.post('/team', requireMinRole('CANDIDATE'), TenancyController.inviteMember);
router.put('/team/:userId/role', requireMinRole('CANDIDATE'), TenancyController.updateMemberRole);
router.delete('/team/:userId', requireMinRole('CANDIDATE'), TenancyController.removeMember);

// Documents
router.get('/documents', TenancyController.listDocuments);
router.post('/documents', requireMinRole('CANDIDATE'), TenancyController.createDocument);
router.delete('/documents/:id', requireMinRole('CANDIDATE'), TenancyController.deleteDocument);

export default router;
