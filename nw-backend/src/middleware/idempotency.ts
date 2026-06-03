import { Request, Response, NextFunction } from 'express';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';

const IDEMPOTENCY_KEY_TTL = 24 * 60 * 60; // 24 hours

export const idempotencyKeyMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const idempotencyKey = req.headers['idempotency-key'] as string;

  // Only apply to POST requests with an idempotency key
  if (req.method !== 'POST' || !idempotencyKey) {
    return next();
  }

  // Idempotency key requires an authenticated user to prevent abuse and ensure proper key scoping
  if (!req.user?.id) {
    logger.warn({ idempotencyKey, path: req.path }, 'Idempotency key used on unauthenticated POST request, skipping.');
    return res.status(401).json({
      success: false,
      error: 'Authentication required for idempotency key usage.',
      code: 'AUTHENTICATION_REQUIRED',
    });
  }

  const userId = req.user.id;
  const redisKey = `idempotency:${userId}:${idempotencyKey}:${req.path}`;

  try {
    const cachedResponse = await redis.get(redisKey);
    if (cachedResponse) {
      logger.info({ userId, path: req.path }, `Returning cached response for idempotency key: ${idempotencyKey}`);
      const { statusCode, headers, body } = JSON.parse(cachedResponse as string);
      res.status(statusCode);
      for (const header in headers) {
        res.setHeader(header, headers[header]);
      }
      return res.send(body);
    }

    // Set a processing flag to prevent concurrent requests with the same key
    const processingFlag = await redis.set(redisKey, 'PROCESSING', { nx: true, ex: 60 }); // Expires in 60s if no response is cached
    if (!processingFlag) {
      logger.warn({ userId, path: req.path }, `Concurrent request or existing processing flag for idempotency key: ${idempotencyKey}`);
      return res.status(409).json({
        success: false,
        error: 'A request with this idempotency key is already being processed or has been processed.',
        code: 'IDEMPOTENCY_KEY_CONFLICT',
      });
    }

    // Intercept the response to cache it
    const originalJson = res.json;
    res.json = function (body?: any) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const responseToCache = { statusCode: res.statusCode, headers: res.getHeaders(), body };
        void redis.set(redisKey, JSON.stringify(responseToCache), { ex: IDEMPOTENCY_KEY_TTL });
        logger.info({ userId: req.user?.id as string, path: req.path, statusCode: res.statusCode }, `Cached response for idempotency key: ${idempotencyKey}`);
      } else {
        void redis.del(redisKey);
      }
      return originalJson.call(this, body);
    };

    const originalSend = res.send;
    res.send = function (body: any) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const responseToCache = {
          statusCode: res.statusCode,
          headers: res.getHeaders(),
          body: body instanceof Buffer ? body.toString('base64') : body,
        };
        void redis.set(redisKey, JSON.stringify(responseToCache), { ex: IDEMPOTENCY_KEY_TTL });
        logger.info({ userId: req.user?.id as string, path: req.path, statusCode: res.statusCode }, `Cached response for idempotency key: ${idempotencyKey}`);
      } else {
        void redis.del(redisKey);
      }
      return originalSend.call(this, body);
    };

    next();
  } catch (error: any) {
    logger.error({ error, userId: (req.user?.id as string) || 'unknown', path: req.path }, `Error in idempotency middleware for key ${idempotencyKey}: ${error.message}`);
    await redis.del(redisKey); // Clean up processing flag on error
    next(error);
  }
};