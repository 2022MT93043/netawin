import { Worker, Job } from 'bullmq';
import { redisConnection } from '../config/redis';
import { prisma } from '../config/database';
import { logger } from '../utils/logger';
import { env } from '../config/env';

/**
 * Processes inbound MSG91 SMS Delivery Reports.
 * Using a worker allows for retries if the database update fails.
 */
export const startMsg91DlrWorker = () => {
  if (!env.REDIS_URL) {
    logger.warn('REDIS_URL not set, MSG91 DLR worker not started');
    return null;
  }

  const worker = new Worker(
    'msg91-dlr',
    async (job: Job) => {
      const report = job.data;
      const { requestId, status, desc } = report;

      // Map MSG91 status to internal PublishJob status
      // Possible MSG91 statuses: Delivered (1), Failed (2), Pending, etc.
      const isSuccess = String(status).toLowerCase() === 'delivered' || status === 1 || status === '1';
      const isFailure = String(status).toLowerCase() === 'failed' || status === 2 || status === '2';

      if (isSuccess || isFailure) {
        await prisma.publishJob.updateMany({
          where: { externalId: requestId },
          data: {
            status: isSuccess ? 'PUBLISHED' : 'FAILED',
            publishedAt: isSuccess ? new Date() : undefined,
            errorMessage: isFailure ? (desc || 'Delivery failed at provider') : null,
          },
        });
        
        logger.debug({ requestId, status }, 'Processed MSG91 DLR via worker');
      }
    },
    { connection: redisConnection, concurrency: 5 }
  );

  worker.on('failed', (job, err) => {
    logger.error({ jobId: job?.id, requestId: job?.data?.requestId, err }, 'MSG91 DLR processing failed');
  });

  return {
    worker,
    stop: async () => await worker.close(),
  };
};