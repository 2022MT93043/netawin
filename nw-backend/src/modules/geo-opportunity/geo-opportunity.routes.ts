import { Router } from 'express';
import { GeoOpportunityController } from './geo-opportunity.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';
import { requireMinRole } from '../../middleware/rbac';

const router = Router();
router.use(authenticate, enforceTenancy);

// GeoNodes
router.get('/nodes', GeoOpportunityController.listNodes);
router.post('/nodes', requireMinRole('CAMPAIGN_MANAGER'), GeoOpportunityController.createNode);
router.get('/nodes/:id/ancestors', GeoOpportunityController.getNodeAncestors);
router.get('/nodes/:id/children', GeoOpportunityController.getNodeChildren);
router.get('/nodes/:id', GeoOpportunityController.getNode);
router.put('/nodes/:id', requireMinRole('CAMPAIGN_MANAGER'), GeoOpportunityController.updateNode);
router.delete(
  '/nodes/:id',
  requireMinRole('CAMPAIGN_MANAGER'),
  GeoOpportunityController.deleteNode,
);

// Opportunity Index
router.get('/opportunities', GeoOpportunityController.listOpportunities);
router.post(
  '/opportunities/recompute',
  requireMinRole('CAMPAIGN_MANAGER'),
  GeoOpportunityController.recompute,
);

// Heatmap, Recommendations, What-If
router.get('/opportunity/heatmap', GeoOpportunityController.getHeatmap);
router.get('/opportunity/recommendations', GeoOpportunityController.getRecommendations);
router.get('/opportunity/recommendations/:id/feedback', GeoOpportunityController.listRecommendationFeedbacks);
router.post('/opportunity/recommendations/:id/feedback', GeoOpportunityController.saveRecommendationFeedback);
router.post('/opportunity/whatif', GeoOpportunityController.whatIfSimulate);

// AreaWatch
router.get('/area-watches', GeoOpportunityController.listAreaWatches);
router.post('/area-watches', requireMinRole('CAMPAIGN_MANAGER'), GeoOpportunityController.createAreaWatch);
router.put('/area-watches/:id', requireMinRole('CAMPAIGN_MANAGER'), GeoOpportunityController.updateAreaWatch);
router.delete('/area-watches/:id', requireMinRole('CAMPAIGN_MANAGER'), GeoOpportunityController.deactivateAreaWatch);
router.get('/area-watches/:id/brief', GeoOpportunityController.getAreaBrief);

// AreaPlan
router.post('/area-watches/:id/plans', requireMinRole('CAMPAIGN_MANAGER'), GeoOpportunityController.createAreaPlan);
router.put('/area-watches/:id/plans/:planId', requireMinRole('CAMPAIGN_MANAGER'), GeoOpportunityController.updateAreaPlan);

export default router;
