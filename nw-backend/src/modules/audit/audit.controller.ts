import type { Request, Response, NextFunction } from 'express';
import { AuditService } from './audit.service';
import { PaginationSchema } from '../../utils/validators';
import { z } from 'zod';
import { sendSuccess } from '../../utils/response';

const AuditListSchema = PaginationSchema.extend({
  userId: z.string().uuid().optional(),
  action: z.string().max(100).optional(),
  resource: z.string().max(100).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

export const AuditController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = AuditListSchema.parse(req.query);
      const result = await AuditService.list(req.tenantId!, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) {
      next(err);
    }
  },
};
