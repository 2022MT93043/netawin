import { Request, Response, NextFunction } from 'express';
import { Queue } from 'bullmq';
import { redisConnection } from '../../config/redis';
import { sendSuccess } from '../../utils/response';
import { logger } from '../../utils/logger';

const dlrQueue = new Queue('msg91-dlr', { connection: redisConnection });

export const Msg91WebhookController = {
  async handle(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;
      logger.info({ body: data }, 'Received MSG91 SMS DLR Webhook');

      // MSG91 delivery report payload can be an array or a single object
      const reports = Array.isArray(data) ? data : [data];

      for (const report of reports) {
        if (!report.requestId) continue;

        // Enqueue the report for background processing with retries
        await dlrQueue.add('process-msg91-dlr', report, {
          attempts: 5,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
          removeOnComplete: true,
        });
      }

      sendSuccess(res, { success: true });
    } catch (err) {
      next(err);
    }
  }
};