import { Redis as RedisNative } from 'ioredis';
import { Redis } from '@upstash/redis';
import { env } from './env';

export const redis: Redis = new Redis({
  url: env.UPSTASH_REDIS_REST_URL,
  token: env.UPSTASH_REDIS_REST_TOKEN,
});

export const redisConnection = new RedisNative(env.REDIS_URL ?? '', {
  maxRetriesPerRequest: null,
});

export const CACHE_TTL = {
  SHORT: 60, // 1 minute
  MEDIUM: 300, // 5 minutes
  LONG: 3600, // 1 hour
  DAY: 86_400, // 24 hours
} as const;

export async function getCached<T>(key: string): Promise<T | null> {
  return redis.get<T>(key);
}

export async function setCached<T>(
  key: string,
  value: T,
  ttl: number = CACHE_TTL.MEDIUM,
): Promise<void> {
  await redis.set(key, value, { ex: ttl });
}

export async function invalidateCache(pattern: string): Promise<void> {
  const keys = await redis.keys(pattern);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
