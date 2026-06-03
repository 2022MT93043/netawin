import { Router } from 'express';
import { PublicCandidateController } from './public-candidate.controller';
import { publicSubmissionLimiter } from '../../middleware/rateLimiter';
import { validateBody } from '../../utils/express';
import { PublicGrievanceSchema, PublicVolunteerSchema } from '../../utils/validators';

const router = Router();

// Public candidate endpoints (no auth)
router.get('/public/:slug', PublicCandidateController.getCandidate);
router.get('/public/:slug/press-kit', PublicCandidateController.getPressKit);
router.get('/public/:slug/events', PublicCandidateController.getEvents);

router.post('/public/:slug/grievance', publicSubmissionLimiter, validateBody(PublicGrievanceSchema), PublicCandidateController.postGrievance);
router.post('/public/:slug/volunteer', publicSubmissionLimiter, validateBody(PublicVolunteerSchema), PublicCandidateController.postVolunteer);

export default router;
