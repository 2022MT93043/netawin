import { Router } from 'express';
import { ConsentPortalController } from './consent.controller';

const router = Router();

// Public Routes (No authentication required)
router.post('/portal/verify', ConsentPortalController.verify);
router.post('/portal/verify/confirm', ConsentPortalController.confirm);

// Portal Authorized Routes (Voter authenticated via OTP JWT)
router.use('/portal', ConsentPortalController.portalAuth);

router.get('/portal/my-consents', ConsentPortalController.listConsents);
router.post('/portal/withdraw/:consentId', ConsentPortalController.withdraw);
router.post('/portal/data-request', ConsentPortalController.dataRequest);
router.post('/portal/erasure-request', ConsentPortalController.erasureRequest);

export default router;