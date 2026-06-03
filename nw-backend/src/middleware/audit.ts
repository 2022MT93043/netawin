import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { logger } from '../utils/logger';

interface AuditOptions {
  action: string;
  resource: string;
}

/**
 * Middleware factory that writes an audit log entry after the response is sent.
 * Use on mutating routes (POST/PUT/PATCH/DELETE).
 */
export function auditLog({ action, resource }: AuditOptions) {
  return (req: Request, res: Response, next: NextFunction): void => {
    res.on('finish', () => {
      if (res.statusCode >= 400) return;

      prisma.auditLog
        .create({
          data: {
            userId: req.user?.sub ?? 'anonymous',
            candidateId: req.tenantId ?? '',
            action,
            resource,
            resourceId: (req.params.id as string) ?? null,
            ipAddress: req.ip ?? '',
            userAgent: req.headers['user-agent'] ?? '',
            statusCode: res.statusCode,
          },
        })
        .catch((err) => logger.warn({ err }, 'Audit log write failed'));
    });

    next();
  };
}
