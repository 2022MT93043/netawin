import { Router } from 'express';
import {
  getOverview,
  getChannelStats,
  getSupportDistribution,
  getVoterAnalytics,
  getCampaignAnalytics,
  getCampaignTopAgents,
  getTopContent,
} from '../controllers/analytics.controller';
import { authMiddleware } from '../middleware/auth.middleware'; // Assuming an auth middleware exists

const router = Router();

// All analytics routes require authentication
router.use(authMiddleware);

router.get('/overview', getOverview);
router.get('/channels', getChannelStats);
router.get('/support-distribution', getSupportDistribution);
router.get('/voter/:voterId', getVoterAnalytics);
router.get('/campaign/:campaignId', getCampaignAnalytics);
router.get('/campaign/:campaignId/top-agents', getCampaignTopAgents);
router.get('/booth-intelligence', getBoothIntelligence); // Assuming this was meant to be imported
router.get('/top-content', getTopContent);

export default router;
