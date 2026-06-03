import type { Request, Response, NextFunction } from 'express';
import { jwtVerify } from 'jose';
import { env } from '../config/env';
import { AuthenticationError } from '../utils/errors';
import { cache } from '../utils/cache';
import type { JWTPayload } from '../types';

const secret = new TextEncoder().encode(env.JWT_SECRET);

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AuthenticationError('Missing or malformed Authorization header');
    }

    const token = authHeader.slice(7);

    // Fast path: check session cache before re-running cryptographic verification
    const tokenHash = Buffer.from(token).toString('base64').slice(-24);
    const sessionKey = `session:${tokenHash}`;
    const cachedPayload = await cache.getOrSet<JWTPayload | null>(
      sessionKey,
      3600, // 60m — matches max JWT lifetime
      async () => {
        const { payload } = await jwtVerify(token, secret);
        const jwtPayload = payload as unknown as JWTPayload;
        return { ...jwtPayload, id: jwtPayload.sub };
      },
    );

    if (!cachedPayload) throw new AuthenticationError('Invalid or expired token');

    req.user = cachedPayload;
    req.tenantId = cachedPayload.candidateId;
    req.partyId = cachedPayload.partyId ?? undefined;

    next();
  } catch (err) {
    if (err instanceof AuthenticationError) return next(err);
    next(new AuthenticationError('Invalid or expired token'));
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return next();
  authenticate(req, _res, next);
}
