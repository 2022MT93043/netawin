import { redis } from '../config/redis';
import { logger } from './logger';

/**
 * Cache-aside: return cached value if present, otherwise call fetchFn,
 * store the result, and return it.
 *
 * Returns null only when fetchFn returns null. A cache miss returns
 * undefined from redis.get — this distinguishes "not cached" from "cached null".
 */
export async function getOrSet<T>(
  key: string,
  ttlSeconds: number,
  fetchFn: () => Promise<T>,
): Promise<T> {
  try {
    const hit = await redis.get<T>(key);
    if (hit !== null && hit !== undefined) return hit;
  } catch (err) {
    logger.warn({ err, key }, '[cache] get error — falling through to DB');
  }

  const value = await fetchFn();

  try {
    await redis.set(key, value, { ex: ttlSeconds });
  } catch (err) {
    logger.warn({ err, key }, '[cache] set error — continuing without caching');
  }

  return value;
}

/** Delete a single key. */
export async function invalidate(key: string): Promise<void> {
  try {
    await redis.del(key);
  } catch (err) {
    logger.warn({ err, key }, '[cache] invalidate error');
  }
}

/**
 * Delete all keys matching a glob pattern.
 * Uses Redis KEYS — suitable for small keyspaces (< ~10k total keys).
 */
export async function invalidatePattern(pattern: string): Promise<void> {
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...(keys as [string, ...string[]]));
    }
  } catch (err) {
    logger.warn({ err, pattern }, '[cache] invalidatePattern error');
  }
}

export const cache = { getOrSet, invalidate, invalidatePattern };
