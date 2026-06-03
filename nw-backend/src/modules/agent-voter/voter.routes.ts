import { Router } from 'express';
import { AgentVoterController, BoothController } from './agent-voter.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';
import { requireMinRole } from '../../middleware/rbac';

const router = Router();
router.use(authenticate, enforceTenancy);

// Legacy bulk voter routes
router.patch('/bulk', AgentVoterController.bulkUpdate);
router.delete('/bulk', requireMinRole('CAMPAIGN_MANAGER'), AgentVoterController.bulkDeleteVoters);

// Booth list (read-only)
router.get('/booths', BoothController.listBooths);
router.get('/booths/checkins', BoothController.listLatestCheckins);

// Booth election-day operations
router.post('/booths/:id/checkin', BoothController.agentCheckin);
router.post('/booths/:id/turnout', BoothController.reportTurnout);
router.post('/booths/:id/voters/:voterId/scan', BoothController.scanVoter);
router.post('/booths/:id/slips/generate', requireMinRole('CAMPAIGN_MANAGER'), BoothController.generateVoterSlips); // This was already here.
router.patch('/tasks/:id/status', requireMinRole('CAMPAIGN_MANAGER'), AgentVoterController.updateTaskStatus);

export default router;
