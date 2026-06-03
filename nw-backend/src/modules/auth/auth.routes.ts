import { Router } from 'express';
import { AuthController } from './auth.controller';
import { authenticate } from '../../middleware/auth';
import { requireMinRole } from '../../middleware/rbac';

const router = Router();

// ── Public routes (no auth required) ─────────────────────────────────────────
router.post('/login', AuthController.login);
router.post('/register/initiate', AuthController.registerInitiate);
router.post('/otp/request', AuthController.requestOtp);
router.post('/otp/verify', AuthController.verifyOtp);
router.post('/refresh', AuthController.refreshTokens);
router.post('/invite/accept', AuthController.acceptInvite);

// Called after password-login when MFA is enabled; accepts mfaToken in body
router.post('/mfa/validate', AuthController.validateMfa);

// OAuth — idToken (Google) or accessToken (Facebook) in body; no prior auth needed
router.post('/oauth/google', AuthController.oauthGoogle);
router.post('/oauth/facebook', AuthController.oauthFacebook);

// ── Protected routes (Bearer token required) ──────────────────────────────────
router.use(authenticate);

router.get('/me', AuthController.getProfile);
router.post('/logout', AuthController.logout);
router.post('/invite', requireMinRole('CAMPAIGN_MANAGER'), AuthController.sendInvite);

router.post('/mfa/setup', AuthController.setupMfa);
router.post('/mfa/verify', AuthController.verifyMfa);
router.post('/mfa/disable', requireMinRole('CANDIDATE'), AuthController.disableMfa);

router.post('/kyc/initiate', AuthController.initiateKyc);
router.get('/kyc/status', AuthController.getKycStatus);

export default router;
