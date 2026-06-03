import { Queue } from 'bullmq';
import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { getWorkerConnection } from '../../workers/queues';
import { logger } from '../../utils/logger';

let _webhookQueue: Queue | null = null;

function getWebhookQueue(): Queue | null {
  if (!_webhookQueue) {
    const conn = getWorkerConnection();
    if (!conn) return null;
    _webhookQueue = new Queue('outbound-webhooks', { connection: conn });
  }
  return _webhookQueue;
}

export type WebhookEvent = 
  | 'subscription.created' 
  | 'subscription.renewed' 
  | 'subscription.cancelled'
  | 'subscription.expired'
  | 'content.published' 
  | 'candidate.suspended' 
  | 'opportunity.tier_changed';

export const OutboundWebhookService = {
  /**
   * Dispatches a webhook event to all subscribed Plan 4+ partners.
   */
  async dispatch(candidateId: string, event: WebhookEvent, payload: any) {
    // Find active subscriptions for this candidate that are interested in this event
    const subscriptions = await prisma.webhookSubscription.findMany({
      where: {
        candidateId,
        isActive: true,
        events: { has: event }
      }
    });

    if (subscriptions.length === 0) return;

    const timestamp = Date.now();

    const queue = getWebhookQueue();
    if (!queue) {
      logger.warn('Webhook queue not available, skipping dispatch');
      return;
    }

    // Queue deliveries to prevent blocking the API thread during network retries
    for (const sub of subscriptions) {
      const webhookBody = {
        event,
        data: payload,
        timestamp,
        webhookId: sub.id,
      };

      await queue.add(
        'deliver-webhook',
        { subscription: sub, body: webhookBody },
        {
          attempts: 3,
          backoff: { type: 'exponential', delay: 5000 },
          removeOnComplete: true,
        }
      );
    }
  },

  async logAttempt(subId: string, event: string, payload: any, status: number, success: boolean, error?: string, attempt: number = 1) {
    await prisma.webhookDeliveryLog.create({
      data: {
        webhookSubscriptionId: subId,
        event,
        payload: payload as any,
        statusCode: status,
        isSuccess: success,
        error,
        attemptCount: attempt
      }
    });
  },

  async replayFromDlq(dlqKey: string) {
    const data = await redis.get(dlqKey) as string | null;
    if (!data) throw new Error('DLQ record not found or expired');
    const { subscription, body } = JSON.parse(data);
    
    const queue = getWebhookQueue();
    if (!queue) throw new Error('Webhook queue not available');

    await queue.add('deliver-webhook', { subscription, body }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: true,
    });

    await redis.del(dlqKey);
  }
};