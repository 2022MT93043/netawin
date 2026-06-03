import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError, ValidationError } from '../utils/errors';
import { logger } from '../utils/logger';
import { monitoring } from '../utils/monitoring';
import { env } from '../config/env';

/**
 * RFC 7807 Problem Details format.
 * Reference: https://tools.ietf.org/html/rfc7807
 */
interface ProblemDetails {
  type: string; // URI identifying the problem type
  title: string; // Short human-readable title
  status: number; // HTTP status code
  detail?: string; // Human-readable explanation
  instance?: string; // URI identifying the specific occurrence
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      error: 'One or more fields failed validation',
      details: err.errors,
    });
    return;
  }

  if (err instanceof ValidationError) {
    const problem: ProblemDetails = {
      type: `https://api.netawin.io/errors/${err.code || 'validation-error'}`,
      title: err.message,
      status: err.statusCode,
      instance: req.path,
    };
    res.status(err.statusCode).json(problem);
    return;
  }

  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error({ err, reqId: req.requestId }, err.message);
      monitoring.captureException(err, { requestId: req.requestId, path: req.path });
    }
    res.status(err.statusCode).json({
      success: false,
      code: err.code,
      error: err.message,
    });
    return;
  }

  const error = err instanceof Error ? err : new Error(String(err));
  logger.error({ err: error, reqId: req.requestId }, 'Unhandled error');
  monitoring.captureException(error, { requestId: req.requestId, path: req.path });

  // In production, never reveal internal error details or stack traces
  const problem: ProblemDetails = {
    type: 'https://api.netawin.io/errors/internal-server-error',
    title: 'Internal Server Error',
    status: 500,
    detail: env.NODE_ENV === 'production' ? undefined : error.message,
    instance: req.path,
  };
  res.status(500).json(problem);
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.path} not found`,
    code: 'NOT_FOUND',
  });
}
