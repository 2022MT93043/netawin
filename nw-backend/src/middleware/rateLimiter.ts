import type { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';

// ── Plan-tier limits (requests per 60 s) ────────────────────────────────────

const PLAN_LIMITS: Record<string, number> = {
  PLAN_1: 300,
  PLAN_2: 300,
  PLAN_3: 600,
  PLAN_4: 1000,
  PLAN_5: 1000,
  PROFILE_BUILDER: 300,
  DORMANT: 60,
};

const WINDOW_SECONDS = 60;

// ── Plan-aware rate limiter ───────────────────────────────────────────────────
// Runs after auth middleware and uses req.user.planTier / req.user.id.

export async function planRateLimiter(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!req.user?.id) {
    return next();
  }

  const userId = req.user.id;
  const planTier = req.user.planTier ?? 'PLAN_1';
  const limit = PLAN_LIMITS[planTier] ?? 300;
  const now = Date.now();
  const windowStart = now - WINDOW_SECONDS * 1000;
  const key = `rl:plan:${userId}`;
  const member = `${now}:${Math.random().toString(36).slice(2, 10)}`;

  let count = limit + 1;
  try {
    await redis.zadd(key, { score: now, member });
    await redis.zremrangebyscore(key, 0, windowStart);
    count = await redis.zcount(key, windowStart, now);
    if (count === 1) {
      await redis.expire(key, WINDOW_SECONDS + 10);
    }
  } catch (err) {
    logger.warn({ err, key }, '[rate-limit] Redis error — allowing request through');
    return next();
  }

  const remaining = Math.max(0, limit - count);
  const retryAfter = WINDOW_SECONDS;

  res.setHeader('X-RateLimit-Limit', String(limit));
  res.setHeader('X-RateLimit-Remaining', String(remaining));

  if (count > limit) {
    res.setHeader('Retry-After', String(retryAfter));
    res.status(429).json({
      error: 'Rate limit exceeded',
      retryAfter,
      upgradePath: '/billing/plans',
    });
    return;
  }

  next();
}

// ── Specific endpoint limiters ────────────────────────────────────────────────

function makeEndpointLimiter(windowSecs: number, maxRequests: number, label: string) {
  return async function endpointLimiter(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    const userId = req.user?.id;
    const fallback = (req.ip ?? 'unknown').replace(/[:.]/g, '_');
    const key = `rl:${label}:${userId ?? fallback}`;

    let count = maxRequests + 1;
    try {
      count = await redis.incr(key);
      if (count === 1) await redis.expire(key, windowSecs);
    } catch (err) {
      logger.warn({ err, label }, '[rate-limit] Redis error — allowing request through');
      return next();
    }

    const remaining = Math.max(0, maxRequests - count);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (count > maxRequests) {
      res.setHeader('Retry-After', String(windowSecs));
      res.status(429).json({
        error: 'Rate limit exceeded',
        retryAfter: windowSecs,
        upgradePath: '/billing/plans',
      });
      return;
    }

    next();
  };
}

/** AI generation: 10 requests per minute per user */
export const aiRequestLimiter = makeEndpointLimiter(60, 10, 'ai');

/** Bulk SMS / WhatsApp broadcast: 5 requests per hour per user */
export const bulkSendLimiter = makeEndpointLimiter(3600, 5, 'bulk-send');

/** Public submissions limiter: 20 requests per hour per IP/user */
export const publicSubmissionLimiter = makeEndpointLimiter(3600, 20, 'public-submission');

// ── Legacy / unauthenticated global limiter (IP-based, 60 req/min) ────────────

export const globalRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.headers.authorization?.startsWith('Bearer ') ?? false,
  message: { success: false, error: 'Too many requests, please try again later.' },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many auth attempts, please try again later.' },
});

/** @deprecated Use aiRequestLimiter instead */
export const aiRateLimiter = makeEndpointLimiter(60, 20, 'ai-legacy');
