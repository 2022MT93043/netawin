import { Router, type Request, type Response } from 'express';
import { env } from '../config/env';
import { prisma } from '../config/database';
import { redis } from '../config/redis';
import { createLogger } from '../utils/logger';

const log = createLogger('health');

export const healthRouter = Router();

// ── GET /health — basic liveness check ────────────────────────────────────────
healthRouter.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: env.NODE_ENV,
    version: process.env.npm_package_version ?? '1.0.0',
    service: 'nw-backend',
  });
});

// ── GET /health/live — liveness check only ────────────────────────────────────
healthRouter.get('/health/live', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// ── GET /health/ready — readiness check (dependencies) ────────────────────────
healthRouter.get('/health/ready', async (_req: Request, res: Response) => {
  const timestamp = new Date().toISOString();
  const services: {
    postgres: 'healthy' | 'unhealthy';
    redis: 'healthy' | 'unhealthy';
    timestamp: string;
  } = {
    postgres: 'unhealthy',
    redis: 'unhealthy',
    timestamp,
  };

  // PostgreSQL check
  try {
    await prisma.$queryRaw`SELECT 1`;
    services.postgres = 'healthy';
  } catch (err) {
    log.warn({ err }, 'Readiness check failed: PostgreSQL');
  }

  // Redis check
  try {
    const pong = await redis.ping();
    if (pong === 'PONG') {
      services.redis = 'healthy';
    }
  } catch (err) {
    log.warn({ err }, 'Readiness check failed: Redis');
  }

  const isReady = services.postgres === 'healthy' && services.redis === 'healthy';
  const status = isReady ? 'healthy' : 'degraded';
  const httpStatus = isReady ? 200 : 503;

  res.status(httpStatus).json({
    status,
    services,
  });
});

// ── GET /health/detailed — detailed health check with metrics ───────────────────
healthRouter.get('/health/detailed', async (_req: Request, res: Response) => {
  const mem = process.memoryUsage();
  const details = {
    status: 'healthy' as 'healthy' | 'degraded',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: env.NODE_ENV,
    version: process.env.npm_package_version ?? '1.0.0',
    service: 'nw-backend',
    dependencies: {
      database: { status: 'healthy' as 'healthy' | 'unhealthy', latencyMs: 0 },
      redis: { status: 'healthy' as 'healthy' | 'unhealthy', latencyMs: 0 },
    },
    memory: {
      heapUsedMb: (mem.heapUsed / 1024 / 1024).toFixed(2),
      heapTotalMb: (mem.heapTotal / 1024 / 1024).toFixed(2),
      rssMb: (mem.rss / 1024 / 1024).toFixed(2),
    },
  };

  // Database check
  const dbStart = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    details.dependencies.database.latencyMs = Date.now() - dbStart;
  } catch (err) {
    details.dependencies.database.status = 'unhealthy';
    details.status = 'degraded';
    log.warn({ err }, 'Database health check failed');
  }

  // Redis check
  const redisStart = Date.now();
  try {
    const pong = await redis.ping();
    if (pong !== 'PONG') throw new Error(`Unexpected ping response: ${pong}`);
    details.dependencies.redis.latencyMs = Date.now() - redisStart;
  } catch (err) {
    details.dependencies.redis.status = 'unhealthy';
    details.status = 'degraded';
    log.warn({ err }, 'Redis health check failed');
  }

  const httpStatus = details.status === 'healthy' ? 200 : 503;
  res.status(httpStatus).json(details);
});
