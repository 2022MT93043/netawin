import type { Request, Response, NextFunction } from 'express';
import { AdminService } from './admin.service';
import { PaginationSchema } from '../../utils/validators';
import { z } from 'zod';
import { sendSuccess, sendNoContent } from '../../utils/response';

const ListCandidatesSchema = PaginationSchema.extend({
  state: z.string().optional(),
  planTier: z.string().optional(),
  isKycVerified: z.coerce.boolean().optional(),
});

export const AdminController = {
  async listCandidates(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = ListCandidatesSchema.parse(req.query);
      const result = await AdminService.listCandidates(query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) {
      next(err);
    }
  },

  async getCandidate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const candidate = await AdminService.getCandidate(req.params.id!);
      sendSuccess(res, candidate);
    } catch (err) {
      next(err);
    }
  },

  async platformStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await AdminService.platformStats();
      sendSuccess(res, stats);
    } catch (err) {
      next(err);
    }
  },

  async suspendCandidate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await AdminService.suspendCandidate(req.params.id!);
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  },

  async reinstateCandidate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await AdminService.reinstateCandidate(req.params.id!);
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  },

  async listUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page, limit } = PaginationSchema.parse(req.query);
      const role = req.query['role'] as string | undefined;
      const result = await AdminService.listAllUsers({ page, limit, role });
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) {
      next(err);
    }
  },

  async impersonateCandidate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await AdminService.impersonateCandidate(
        req.user!.sub,
        req.user!.candidateId,
        req.params.id!,
      );
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  },

  async grantGoodwillCredits(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = z
        .object({
          type: z.enum(['AI_TEXT_PACK', 'SMS_PACK']),
          quantity: z.number().int().min(1).max(10000),
          reason: z.string().min(1).max(500),
        })
        .parse(req.body);
      const addon = await AdminService.grantGoodwillCredits(
        req.params.id!,
        req.user!.sub,
        req.user!.candidateId,
        dto,
      );
      sendSuccess(res, addon);
    } catch (err) {
      next(err);
    }
  },

  async getModerationQueue(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = PaginationSchema.extend({ flaggedReason: z.string().optional() }).parse(req.query);
      const result = await AdminService.getModerationQueue(query as { page: number; limit: number; flaggedReason?: string });
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) {
      next(err);
    }
  },

  async moderationAction(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = z
        .object({
          action: z.enum(['APPROVE', 'REJECT']),
          comment: z.string().max(500).optional(),
        })
        .parse(req.body);
      const result = await AdminService.moderationAction(
        req.params.id!,
        req.user!.sub,
        req.user!.candidateId,
        dto,
      );
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  },

  async listFeatureFlags(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tenantId } = z
        .object({ tenantId: z.string().uuid().optional() })
        .parse(req.query);
      const flags = await AdminService.listFeatureFlags(tenantId);
      sendSuccess(res, flags);
    } catch (err) {
      next(err);
    }
  },

  // PUT /admin/feature-flags/:key
  async setFeatureFlag(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const key = req.params.key!;
      const { enabled, tenantId, value } = z
        .object({
          enabled: z.boolean(),
          tenantId: z.string().uuid().optional(),
          value: z.unknown().optional(),
        })
        .parse(req.body);
      const result = await AdminService.setFeatureFlag(
        key,
        enabled,
        req.user!.sub,
        tenantId,
        value,
      );
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  },

  // POST /admin/candidates/:id/credits
  async grantCredits(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = z
        .object({
          type: z.enum(['ai_credits', 'sms']),
          amount: z.number().int().min(1).max(10000),
          reason: z.string().min(1).max(500),
        })
        .parse(req.body);
      const addonType = dto.type === 'ai_credits' ? 'AI_TEXT_PACK' : 'SMS_PACK';
      const addon = await AdminService.grantGoodwillCredits(
        req.params.id!,
        req.user!.sub,
        req.user!.candidateId,
        { type: addonType, quantity: dto.amount, reason: dto.reason },
      );
      sendSuccess(res, addon);
    } catch (err) {
      next(err);
    }
  },

  async getAtRiskAreas(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const areas = await AdminService.getAtRiskAreas();
      sendSuccess(res, areas);
    } catch (err) {
      next(err);
    }
  },
};
