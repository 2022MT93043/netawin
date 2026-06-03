import { Router } from 'express';
import { CampaignController } from './campaign.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';
import { requireMinRole } from '../../middleware/rbac';
import { UserRole } from '@prisma/client';

const router = Router();

router.use(authenticate, enforceTenancy);

router.get('/', CampaignController.listCampaigns);
router.post('/', requireMinRole(UserRole.CAMPAIGN_MANAGER), CampaignController.createCampaign);
router.get('/:id', CampaignController.getCampaign);
router.put('/:id', requireMinRole(UserRole.CAMPAIGN_MANAGER), CampaignController.updateCampaign);
router.delete('/:id', requireMinRole(UserRole.CAMPAIGN_MANAGER), CampaignController.archiveCampaign);

// Calendar Events for a specific campaign
router.get('/:campaignId/events', CampaignController.listCalendarEvents);
router.post('/:campaignId/events', requireMinRole(UserRole.CAMPAIGN_MANAGER), CampaignController.createCalendarEvent);
router.put('/:campaignId/events/:eventId', requireMinRole(UserRole.CAMPAIGN_MANAGER), CampaignController.updateCalendarEvent);
router.delete('/:campaignId/events/:eventId', requireMinRole(UserRole.CAMPAIGN_MANAGER), CampaignController.deleteCalendarEvent);

// Campaign Tasks for a specific campaign
router.get('/:campaignId/tasks', CampaignController.listCampaignTasks);
router.post('/:campaignId/tasks', requireMinRole(UserRole.CAMPAIGN_MANAGER), CampaignController.createCampaignTask);
router.put('/:campaignId/tasks/:taskId', requireMinRole(UserRole.CAMPAIGN_MANAGER), CampaignController.updateCampaignTask);
router.delete('/:campaignId/tasks/:taskId', requireMinRole(UserRole.CAMPAIGN_MANAGER), CampaignController.deleteCampaignTask);

export default router;