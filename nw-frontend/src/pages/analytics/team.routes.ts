import { Router } from 'express';
import { TeamController } from './team.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';
import { requireMinRole } from '../../middleware/rbac';
import { UserRole } from '@prisma/client';

const router = Router();

// All team management routes require authentication and tenancy enforcement
router.use(authenticate, enforceTenancy);

// Only CANDIDATE and CAMPAIGN_MANAGER can manage team members
router.get('/', requireMinRole(UserRole.CAMPAIGN_MANAGER), TeamController.listTeamMembers);
router.post('/invite', requireMinRole(UserRole.CANDIDATE), TeamController.inviteMember);
router.patch('/:memberId/role', requireMinRole(UserRole.CANDIDATE), TeamController.updateMemberRole);
router.delete('/:memberId', requireMinRole(UserRole.CANDIDATE), TeamController.removeMember);

export default router;