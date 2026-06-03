import type { Request, Response, NextFunction } from 'express';
import { AuthorizationError } from '../utils/errors';
import type { UserRole } from '@prisma/client';

const roleHierarchy: Record<UserRole, number> = {
  SUPER_ADMIN: 100,
  PARTY_ADMIN: 80,
  CANDIDATE: 60,
  CAMPAIGN_MANAGER: 40,
  FIELD_AGENT: 20,
  VIEWER: 10,
};

export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const userRole = req.user?.role as UserRole | undefined;
    if (!userRole || !roles.includes(userRole)) {
      return next(new AuthorizationError(`Requires one of roles: ${roles.join(', ')}`));
    }
    next();
  };
}

export function requireMinRole(minRole: UserRole) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const userRole = req.user?.role as UserRole | undefined;
    if (!userRole || roleHierarchy[userRole] < roleHierarchy[minRole]) {
      return next(new AuthorizationError(`Requires minimum role: ${minRole}`));
    }
    next();
  };
}
