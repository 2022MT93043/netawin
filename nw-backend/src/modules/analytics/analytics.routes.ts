import { Router } from 'express';
import { AnalyticsController } from './analytics.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';

const router = Router();
router.use(authenticate, enforceTenancy);

router.get('/overview', AnalyticsController.overview);
router.get('/content-performance', AnalyticsController.contentPerformance);
router.get('/channels', AnalyticsController.channelAnalytics);
router.get('/voters', AnalyticsController.voterStats);
router.get('/agents', AnalyticsController.agentPerformance);
router.get('/geo', AnalyticsController.geoBreakdown);

// New HLD-specified endpoints
router.get('/social', AnalyticsController.socialPerformance);
router.get('/booths', AnalyticsController.boothHeatmap);
router.get('/opportunity-trend', AnalyticsController.opportunityTrend);
router.get('/expenditure', AnalyticsController.expenditure);
router.post('/campaign-report', AnalyticsController.campaignReport);

export default router;
