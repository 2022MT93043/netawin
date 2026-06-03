import pino from 'pino';
import { env } from '../config/env';

export const logger = pino({
  level: env.LOG_LEVEL,
  transport:
    env.NODE_ENV !== 'production'
      ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:standard' } }
      : undefined,
  base: { service: 'nw-backend', env: env.NODE_ENV },
});

export function createLogger(module: string) {
  return logger.child({ module });
}

/**
 * Sanitize an object for logging by removing PII fields.
 * Recursively processes nested objects and arrays.
 * 
 * PII fields redacted: phone, mobile, email, epicId, aadhaar, password, token, refreshToken
 */
export function sanitizeForLog(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (typeof obj !== 'object') {
    return obj;
  }

  // Handle arrays
  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeForLog(item));
  }

  // Handle objects
  const sanitized: Record<string, any> = {};
  const piiFields = new Set([
    'phone',
    'mobile',
    'email',
    'epicId',
    'epicid',
    'aadhaar',
    'password',
    'token',
    'refreshToken',
    'accessToken',
  ]);

  for (const [key, value] of Object.entries(obj)) {
    if (piiFields.has(key.toLowerCase())) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeForLog(value);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}
