import { Router } from 'express';
import { ContentController } from './content.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';
import { requireMinRole } from '../../middleware/rbac';
import { UserRole } from '@prisma/client';

const router = Router();

router.use(authenticate, enforceTenancy);

router.get('/templates', ContentController.listTemplates);
router.post('/templates', ContentController.createTemplate);
router.get('/templates/:id', ContentController.getTemplate);
router.put('/templates/:id', ContentController.updateTemplate);
router.delete('/templates/:id', ContentController.deleteTemplate);

router.get('/', ContentController.listContent);
router.get('/:id', ContentController.getContent);
router.post('/', ContentController.createContent);
router.put('/:id', ContentController.updateContent);
router.delete('/:id', ContentController.deleteContent);
router.post('/:contentId/submit', ContentController.submitContent);
router.post('/:contentId/review', requireMinRole(UserRole.CAMPAIGN_MANAGER), ContentController.reviewContent);

export default router;