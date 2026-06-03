import { Request, Response, NextFunction } from 'express';
import { AdminKycService } from './admin-kyc.service';
import { sendSuccess } from '../../utils/response';
import { z } from 'zod';
import { KycStatus } from '@prisma/client';

const ListKycSchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('10').transform(Number),
  status: z.nativeEnum(KycStatus).optional(),
  search: z.string().optional(),
});

const UpdateKycSchema = z.object({
  status: z.nativeEnum(KycStatus),
  reason: z.string().max(500).optional().default('Manual admin override'),
});

export const AdminKycController = {
  async listRequests(req: Request, res: Response, next: NextFunction) {
    try {
      const query = ListKycSchema.parse(req.query);
      const result = await AdminKycService.listKycRequests(query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) { next(err); }
  },

  async getDocuments(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const result = await AdminKycService.getKycDocuments(userId!);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  },

  async uploadDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const result = await AdminKycService.registerManualDocument(userId!, req.body);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async exportRequests(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, search } = req.query as Record<string, string>;
      const stream = await AdminKycService.exportKycRequests({
        status: status as KycStatus,
        search,
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="kyc-requests-${Date.now()}.csv"`);
      stream.pipe(res);
    } catch (err) { next(err); }
  },

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const { status, reason } = UpdateKycSchema.parse(req.body);
      const result = await AdminKycService.updateKycStatus(
        userId!, status, reason, req.user!.id, req.user!.candidateId
      );
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },
};