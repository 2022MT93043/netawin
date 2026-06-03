import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { AuthorizationError } from '../utils/errors';

/**
 * Sets the PostgreSQL RLS session variable so every subsequent query in this
 * request is automatically scoped to the authenticated candidate's rows.
 * Must be placed after authenticate() middleware.
 */
export async function enforceTenancy(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const candidateId = req.tenantId;
    if (!candidateId) {
      return next(new AuthorizationError('Tenant context missing'));
    }

    // set_config($1, true) scopes the variable to the current transaction (RLS enforcement)
    await prisma.$executeRaw`SELECT set_config('app.current_candidate_id', ${candidateId}, true)`;

    next();
  } catch (err) {
    next(err);
  }
}
