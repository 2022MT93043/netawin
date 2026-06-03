import { logger } from './logger';
import { env } from '../config/env';

interface ErrorContext {
  userId?: string;
  tenantId?: string;
  requestId?: string;
  path?: string;
  [key: string]: unknown;
}

export const monitoring = {
  captureException(error: Error, context: ErrorContext = {}): void {
    logger.error({ err: error, ...context }, 'Exception captured');

    if (env.NODE_ENV === 'production' && env.SENTRY_DSN) {
      sendToSentry(error, context).catch(() => {
        // Monitoring must never crash the application
      });
    }
  },

  captureMessage(
    message: string,
    level: 'info' | 'warning' | 'error' = 'info',
    context: ErrorContext = {},
  ): void {
    const pinoLevel = level === 'warning' ? 'warn' : level;
    logger[pinoLevel]({ ...context }, message);
  },
};

async function sendToSentry(error: Error, context: ErrorContext): Promise<void> {
  if (!env.SENTRY_DSN) return;

  // Use Sentry Store API without requiring the @sentry/node package
  const dsn = new URL(env.SENTRY_DSN);
  const projectId = dsn.pathname.replace('/', '');
  const endpoint = `${dsn.protocol}//${dsn.host}/api/${projectId}/store/`;
  const authHeader = `Sentry sentry_version=7, sentry_key=${dsn.username}`;

  const payload = {
    timestamp: new Date().toISOString(),
    platform: 'node',
    level: 'error',
    exception: {
      values: [
        {
          type: error.name,
          value: error.message,
          stacktrace: { frames: parseStack(error.stack) },
        },
      ],
    },
    extra: context,
    tags: {
      environment: env.NODE_ENV,
      service: 'nw-backend',
    },
  };

  await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Sentry-Auth': authHeader,
    },
    body: JSON.stringify(payload),
  });
}

interface StackFrame {
  filename: string;
  lineno: number;
  function: string;
}

function parseStack(stack?: string): StackFrame[] {
  if (!stack) return [];
  return stack
    .split('\n')
    .slice(1)
    .map((line) => {
      const withContext = line.trim().match(/^at (.+) \((.+):(\d+):\d+\)$/);
      if (withContext) {
        return {
          function: withContext[1],
          filename: withContext[2],
          lineno: Number(withContext[3]),
        };
      }
      const withoutContext = line.trim().match(/^at (.+):(\d+):\d+$/);
      if (withoutContext) {
        return {
          function: '<anonymous>',
          filename: withoutContext[1],
          lineno: Number(withoutContext[2]),
        };
      }
      return { function: line.trim(), filename: 'unknown', lineno: 0 };
    });
}
