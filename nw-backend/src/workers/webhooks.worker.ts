import { Worker, Job } from 'bullmq';
import crypto from 'crypto';
import { getWorkerConnection } from './queues';
import { redis } from '../config/redis';
import { OutboundWebhookService } from '../modules/webhooks/outbound.service';
import { logger } from '../utils/logger';

/**
 * Webhooks Worker handles the outbound delivery of webhook events to partners.
 * It offloads network-heavy operations from the main API thread.
 */
export const startWebhooksWorker = () => {
  const conn = getWorkerConnection();
  if (!conn) {
    logger.warn('Worker Redis connection not available, Webhooks worker not started');
    return null;
  }

  const worker = new Worker(
    'outbound-webhooks',
    async (job: Job) => {
      const { subscription, body } = job.data;
      const payloadString = JSON.stringify(body);

      // Generate HMAC-SHA256 signature
      const signature = crypto
        .createHmac('sha256', subscription.signingSecret)
        .update(payloadString)
        .digest('hex');

      try {
        const response = await fetch(subscription.targetUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-NetaWin-Signature': signature,
            'X-NetaWin-Event': body.event,
          },
          body: payloadString,
        });

        if (!response.ok) {
          const responseText = await response.text().catch(() => '');
          throw new Error(
            `Webhook delivery failed with status ${response.status}: ${responseText}`,
          );
        }

        // Log successful delivery
        await OutboundWebhookService.logAttempt(
          subscription.id,
          body.event,
          body,
          response.status,
          true,
          undefined,
          job.attemptsMade + 1
        );
      } catch (err: any) {
        const status = err.response?.status || 0;
        const error = err.message;
        const attempt = job.attemptsMade + 1;

        // If this was the last attempt allowed by BullMQ, move to DLQ
        if (attempt >= (job.opts.attempts || 3)) {
          logger.error({ subId: subscription.id, error }, 'Webhook delivery failed after max retries');
          
          await OutboundWebhookService.logAttempt(subscription.id, body.event, body, status, false, error, attempt);

          // Write to Redis DLQ for manual inspection and replay
          const dlqKey = `webhook:dlq:${subscription.id}:${body.timestamp}`;
          await redis.set(
            dlqKey,
            JSON.stringify({ subscription, body, error, lastStatus: status }),
            { ex: 604800 } // Keep for 7 days
          );
        }

        // Rethrow to trigger BullMQ's automatic backoff retry
        throw err;
      }
    },
    { connection: conn, concurrency: 10 }
  );

  return {
    worker,
    stop: async () => await worker.close(),
  };
};
