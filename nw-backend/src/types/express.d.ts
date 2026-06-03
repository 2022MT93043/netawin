import type { JWTPayload } from './index';

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
      tenantId?: string; // candidateId from JWT
      partyId?: string; // partyId from JWT (if party-scoped)
      requestId?: string;
    }
  }
}

export {};
