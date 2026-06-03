import { Router } from 'express';
import { AiController } from './ai.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';
import { aiCreditCheck } from '../../middleware/ai-credit-check';
import { aiRequestLimiter } from '../../middleware/rateLimiter';

const router = Router();

router.use(authenticate, enforceTenancy);
// AI generation is additionally throttled to 10 req/min per user
router.use('/generate', aiRequestLimiter);

// Original generate endpoint — uses existing aiCreditCheck middleware (5 credits)
router.post('/generate', aiCreditCheck, AiController.generateContent);

// New endpoints — credit check is handled inside the service methods
router.post('/generate/speech', AiController.generateSpeech);
router.post('/generate/rewrite', AiController.rewriteText);
router.post('/generate/image', AiController.generateImage);

export default router;
