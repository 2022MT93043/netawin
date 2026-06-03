import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { AgentVoterController } from './agent-voter.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';
import { requireMinRole } from '../../middleware/rbac';

// Configure multer for CSV uploads
const upload = multer({
  dest: path.join(process.cwd(), '.temp-uploads'),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB max
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== 'text/csv' && !file.originalname.endsWith('.csv')) {
      return cb(new Error('Only CSV files are allowed'));
    }
    cb(null, true);
  },
});

const router = Router();
router.use(authenticate, enforceTenancy);

// Agents
router.get('/agents', AgentVoterController.listAgents);
router.post('/agents', requireMinRole('CAMPAIGN_MANAGER'), AgentVoterController.createAgent);
router.get('/agents/:id', AgentVoterController.getAgent);
router.put('/agents/:id', requireMinRole('CAMPAIGN_MANAGER'), AgentVoterController.updateAgent);
router.delete(
  '/agents/:id',
  requireMinRole('CAMPAIGN_MANAGER'),
  AgentVoterController.deactivateAgent,
);

// Agent Tasks
router.get('/tasks', AgentVoterController.listTasks);
router.post('/tasks', requireMinRole('CAMPAIGN_MANAGER'), AgentVoterController.createTask);
router.put('/tasks/:id', AgentVoterController.updateTask);

// Voters (static paths before /:id)
router.get('/voters', AgentVoterController.listVoters);
router.post('/voters', AgentVoterController.createVoter);
router.get('/voters/export', requireMinRole('FIELD_AGENT'), AgentVoterController.exportVoters);
router.get('/voters/import/:jobId', AgentVoterController.getImportStatus);
router.post(
  '/voters/bulk-import',
  requireMinRole('CAMPAIGN_MANAGER'),
  upload.single('file'),
  AgentVoterController.bulkImport,
);
router.patch(
  '/voters/bulk-update',
  requireMinRole('CAMPAIGN_MANAGER'),
  AgentVoterController.bulkUpdate,
);
router.get('/voters/:id', AgentVoterController.getVoter);
router.put('/voters/:id', AgentVoterController.updateVoter);
router.delete('/voters/:id', requireMinRole('CAMPAIGN_MANAGER'), AgentVoterController.deleteVoter);

// Surveys
router.get('/surveys', AgentVoterController.listSurveys);
router.post('/surveys', AgentVoterController.recordSurvey);

export default router;
