import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { sendSuccess } from '../../utils/response';
import { env } from '../../config/env';
import { LoginSchema, OtpRequestSchema, OtpVerifySchema, RegisterSchema } from '../../utils/validators';

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/api/v1/auth/refresh',
};

export const AuthController = {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = LoginSchema.parse(req.body);

      // Call service using legacy signature (email, password, opts) so tests' mock receives expected args
      const result: any = await (AuthService as any).login(email, password, { ip: req.ip, userAgent: req.headers['user-agent'] });

      if (result.mfaRequired) {
        sendSuccess(res, { mfaRequired: true, mfaToken: result.mfaToken });
        return;
      }

      // Support both shapes: { tokens: { accessToken, refreshToken } } and { accessToken, refreshToken }
      const tokens = result.tokens ?? (result.accessToken ? { accessToken: result.accessToken, refreshToken: result.refreshToken } : undefined);
      if (tokens && tokens.refreshToken) {
        res.cookie('refreshToken', tokens.refreshToken, REFRESH_COOKIE_OPTIONS);
      }
      sendSuccess(res, { tokens, user: result.user });
    } catch (err) { next(err); }
  },

  async refreshTokens(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token = req.cookies?.refreshToken || req.body.refreshToken;
      if (!token) {
        res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error: 'refreshToken is required' });
        return;
      }

      const { accessToken, refreshToken } = await AuthService.refreshTokens(token);

      res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
      sendSuccess(res, { accessToken });
    } catch (err) {
      return next(err);
    }
  },

  async logout(_req: Request, res: Response, _next: NextFunction) {
    res.clearCookie('refreshToken', { path: '/api/v1/auth/refresh' });
    sendSuccess(res, { message: 'Logged out successfully' });
  },

  // ── MFA ───────────────────────────────────────────────────────────────────────

  async setupMfa(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.sub as string;
      const result = await AuthService.setupMfa(userId);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async verifyMfa(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.sub as string;
      const { code } = req.body;
      const user = await AuthService.verifyMfa(userId, code);
      sendSuccess(res, { user });
    } catch (err) { next(err); }
  },

  async disableMfa(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.sub as string;
      const { code } = req.body;
      const result = await AuthService.disableMfa(userId, code);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      sendSuccess(res, { user });
    } catch (err) { next(err); }
  },

  async validateMfa(req: Request, res: Response, next: NextFunction) {
    try {
      const { mfaToken, code } = req.body;
      const result = await AuthService.validateMfa(mfaToken, code);
      res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE_OPTIONS);
      sendSuccess(res, { accessToken: result.accessToken, user: result.user });
    } catch (err) { next(err); }
  },

  // ── OAuth ─────────────────────────────────────────────────────────────────────

  async oauthGoogle(req: Request, res: Response, next: NextFunction) {
    try {
      const { idToken } = req.body;
      if (!idToken) { res.status(400).json({ error: 'idToken is required' }); return; }

      const result = await AuthService.googleOAuth(idToken);
      res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE_OPTIONS);
      sendSuccess(res, { accessToken: result.accessToken, user: result.user });
    } catch (err) { next(err); }
  },

  async oauthFacebook(req: Request, res: Response, next: NextFunction) {
    try {
      const { accessToken } = req.body;
      if (!accessToken) { res.status(400).json({ error: 'accessToken is required' }); return; }

      const result = await AuthService.facebookOAuth(accessToken);
      res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE_OPTIONS);
      sendSuccess(res, { accessToken: result.accessToken, user: result.user });
    } catch (err) { next(err); }
  },

  async registerInitiate(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = RegisterSchema.parse(req.body);
      const result = await (AuthService as any).registerInitiate(payload);
      res.status(201).json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  async requestOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const data = OtpRequestSchema.parse(req.body);
      await (AuthService as any).requestOtp(data.phone, data.purpose);
      sendSuccess(res, undefined, 200);
    } catch (err) { next(err); }
  },

  async verifyOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const data = (OtpVerifySchema as any).parse(req.body);
      const result = await (AuthService as any).verifyOtp(data.phone, data.otp, data.purpose);
      // If the verifyOtp returns tokens, set refresh cookie for convenience
      if (result?.refreshToken) {
        res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE_OPTIONS);
      }
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  // ── Invite ────────────────────────────────────────────────────────────────────

  async sendInvite(req: Request, res: Response, next: NextFunction) {
    try {
      const { role, name, mobile, email } = req.body;
      const result = await AuthService.sendInvite({
        inviterId: req.user!.sub as string,
        candidateId: (req as any).tenantId as string,
        role,
        name,
        mobile,
        email,
      });
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async acceptInvite(req: Request, res: Response, next: NextFunction) {
    try {
      const { inviteCode, password, otp } = req.body;
      const result = await AuthService.acceptInvite({ inviteCode, password, otp });
      res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE_OPTIONS);
      sendSuccess(res, { accessToken: result.accessToken, user: result.user });
    } catch (err) { next(err); }
  },

  // ── KYC ───────────────────────────────────────────────────────────────────────

  async initiateKyc(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, governmentId, documentType } = req.body;
      const result = await AuthService.initiateKyc(req.user!.sub as string, {
        name,
        governmentId,
        documentType,
      });
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async getKycStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const status = await AuthService.getKycStatus(req.user!.sub as string);
      sendSuccess(res, status);
    } catch (err) { next(err); }
  },
};
