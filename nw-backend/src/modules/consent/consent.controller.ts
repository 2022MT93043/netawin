import { Request, Response, NextFunction } from 'express';
import { ConsentPortalService } from './consent.service';
import { sendSuccess } from '../../utils/response';
import { z } from 'zod';
import { jwtVerify } from 'jose';
import { env } from '../../config/env';

const VerifySchema = z.object({ mobile: z.string().regex(/^\+?[1-9]\d{1,14}$/) });
const ConfirmSchema = z.object({ verificationToken: z.string(), otp: z.string().length(6) });

const SECRET = new TextEncoder().encode(env.JWT_SECRET || 'dev_secret_at_least_32_chars');

export const ConsentPortalController = {
  async verify(req: Request, res: Response, next: NextFunction) {
    try {
      const { mobile } = VerifySchema.parse(req.body);
      const result = await ConsentPortalService.initiateVerification(mobile);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async confirm(req: Request, res: Response, next: NextFunction) {
    try {
      const { verificationToken, otp } = ConfirmSchema.parse(req.body);
      const result = await ConsentPortalService.confirmVerification(verificationToken, otp);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  // Middleware for portal authentication
  async portalAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing token' });
      return;
    }
    try {
      const token = authHeader.split(' ')[1]!;
      const { payload } = await jwtVerify(token, SECRET);
      (req as any).voterMobile = payload.mobile;
      next();
    } catch (err) {
      res.status(401).json({ error: 'Invalid token' });
    }
  },

  async listConsents(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await ConsentPortalService.listVoterConsents((req as any).voterMobile);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  },

  async withdraw(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ConsentPortalService.withdrawConsent(req.params.consentId!, (req as any).voterMobile);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async dataRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const { candidateId } = z.object({ candidateId: z.string().uuid() }).parse(req.body);
      const result = await ConsentPortalService.getVoterData((req as any).voterMobile, candidateId);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async erasureRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const { candidateId, reason } = z.object({ 
        candidateId: z.string().uuid(), 
        reason: z.string().optional() 
      }).parse(req.body);
      const result = await ConsentPortalService.requestErasure(
        (req as any).voterMobile, 
        candidateId, 
        reason
      );
      sendSuccess(res, result);
    } catch (err) { next(err); }
  }
};