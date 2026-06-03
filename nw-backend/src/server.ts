import 'dotenv/config';
import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import * as Sentry from '@sentry/node';
import { logger } from './utils/logger';
import app from './app';
import { socketService } from './services/socket.service';
import { startPublishWorker } from './workers/publish.worker';
import { startReportsWorker } from './workers/reports.worker';
import { startAnalyticsWorker } from './workers/analytics.worker';
import { startNotificationsWorker } from './workers/notifications.worker';
import { startDataRetentionWorker } from './workers/data-retention.worker';
import { startOpportunityWorker } from './workers/opportunity.worker';
import { startMsg91DlrWorker } from './workers/msg91-dlr.worker';
import { startWebhooksWorker } from './workers/webhooks.worker';
import { startVoterImportWorker } from './workers/voter-import.worker';
import { closeWorkerConnections } from './workers/queues';

async function start(): Promise<void> {
  // Initialize Sentry as early as possible
  Sentry.init({
    dsn: env.SENTRY_DSN,
    environment: env.NODE_ENV,
    tracesSampleRate: 0.1,
  });
  await connectDatabase();
  logger.info('Database connected');

  // Start all BullMQ workers (each returns null if REDIS_URL is not set)
  const stopPublishWorker = startPublishWorker();
  const reportsWorker = startReportsWorker();
  const analyticsHandle = startAnalyticsWorker();
  const notificationsHandle = startNotificationsWorker();
  const dataRetentionHandle = startDataRetentionWorker();
  const opportunityHandle = startOpportunityWorker();
  const msg91DlrHandle = startMsg91DlrWorker();
  const webhooksHandle = startWebhooksWorker();
  const voterImportHandle = startVoterImportWorker();

  // Register recurring cron jobs (idempotent — BullMQ deduplicates by jobId)
  analyticsHandle?.scheduleDaily();
  notificationsHandle?.scheduleDaily();
  dataRetentionHandle?.scheduleDaily();
  opportunityHandle?.scheduleDaily();

  const server = app.listen(env.PORT, () => {
    logger.info(`nw-backend running on port ${env.PORT} [${env.NODE_ENV}]`);
  });

  socketService.init(server);

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`${signal} received — shutting down gracefully`);
    server.close(async () => {
      if (stopPublishWorker) await stopPublishWorker.close();
      await reportsWorker?.close();
      await analyticsHandle?.stop();
      await notificationsHandle?.stop();
      await dataRetentionHandle?.stop();
      await opportunityHandle?.stop();
      await msg91DlrHandle?.stop();
      await webhooksHandle?.stop();
      await voterImportHandle?.close();
      await closeWorkerConnections();
      await disconnectDatabase();
      logger.info('Server closed');
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', async (reason) => {
    logger.error({ reason }, 'Unhandled promise rejection');
    if (reason instanceof Error) {
      Sentry.captureException(reason);
    } else {
      Sentry.captureMessage(`Unhandled promise rejection: ${String(reason)}`, 'error');
    }
    await Sentry.flush(2000);
  });

  process.on('uncaughtException', async (error: Error) => {
    logger.error({ err: error }, 'Uncaught exception');
    Sentry.captureException(error);
    await Sentry.flush(2000);
    process.exit(1);
  });
}

start().catch((err) => {
  logger.error({ err }, 'Failed to start server');
  process.exit(1);
});
