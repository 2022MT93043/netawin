import pinoHttp from 'pino-http';
import { randomUUID } from 'crypto';
import { logger, sanitizeForLog } from '../utils/logger';

export const requestLogger = pinoHttp({
  logger,
  genReqId: (req: any) => req.headers['x-request-id'] || randomUUID(), // Use X-Request-ID if provided, otherwise generate
  customProps: (req: any, res: any) => ({
    correlation_id: req.id,
    tenant_id: req.candidateId,
    user_id: req.user?.id,
    route: (req as any).originalUrl || req.url,
    status_code: res.statusCode,
    duration_ms: (res as any).responseTime || 0,
    request_body: sanitizeForLog(req.body),
  }),
  customSuccessMessage: (req: any, res: any) =>
    `${req.method} ${req.url} ${res.statusCode} - ${(res as any).responseTime}ms`,
  customErrorMessage: (req: any, res: any, err: Error) =>
    `${req.method} ${req.url} ${res.statusCode} - ${(res as any).responseTime}ms — ${err.message}`,
  redact: { // Expanded PII redaction
    paths: ['req.headers.authorization', 'req.body.password', 'req.body.token', 'req.body.phone', 'req.body.mobile', 'req.body.email', 'req.body.epicId', 'req.body.aadhaar'],
    censor: '[REDACTED]',
  },
});
