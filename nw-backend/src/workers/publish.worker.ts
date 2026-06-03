import { Worker, type Job } from 'bullmq';
import { getWorkerConnection } from './queues';
import { prisma } from '../config/database';
import { OutboundWebhookService } from '../modules/webhooks/outbound.service';
import { logger } from '../utils/logger';
import { providerRegistry } from '../modules/publishing/provider-registry';
import { PublishJobPayload } from '../types/bullmq';

const processPublishJob = async (job: Job<PublishJobPayload>) => {
  const { publishJobId, channel, candidateId } = job.data;

  try {
    // Fetch the publish job with all necessary relations
    const jobRecord = await prisma.publishJob.findUnique({
      where: { id: publishJobId },
      include: {
        content: true,
        candidate: {
          include: {
            channelConfigs: {
              where: { channel, isActive: true },
              take: 1,
            },
          },
        },
      },
    });

    if (!jobRecord) {
      throw new Error(`Publish job not found: ${publishJobId}`);
    }

    if (jobRecord.candidate.channelConfigs.length === 0) {
      throw new Error(
        `Channel configuration missing or inactive for ${channel} in candidate ${candidateId}`,
      );
    }

    // Get the appropriate adapter for this channel
    const adapter = providerRegistry.getAdapter(channel);
    const channelConfig = jobRecord.candidate.channelConfigs[0];
    const content = jobRecord.content;

    // Construct the content payload for the adapter
    // Convert Content model to the format expected by adapters
    const contentPayload = {
      message: content.body || content.title || 'Check the link for more details',
      link: (content.metadata as any)?.url || undefined,
      mediaUrls: (content.mediaUrls as string[]) || [],
      scheduledFor: jobRecord.scheduledAt || undefined,
      templateName: (jobRecord.channelOptions as any)?.templateName || undefined,
      templateVariables: (jobRecord.channelOptions as any)?.templateVariables || undefined,
      pageId: channelConfig.accountId || undefined,
      phoneNumberId: channelConfig.accountId || undefined,
    };

    logger.info(
      { publishJobId, channel, contentId: jobRecord.contentId },
      '[publish-worker] Processing publish job',
    );

    // Send the content via the adapter
    const result = await adapter.send(contentPayload, channelConfig);

    // Record success in the provider registry (for health tracking)
    providerRegistry.recordSuccess(channel);

    // Update the publish job with success status and external references
    const updated = await prisma.publishJob.update({
      where: { id: publishJobId },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
        externalId: result.externalId,
        externalUrl: result.externalUrl,
        errorMessage: null,
      },
      include: { content: true },
    });

    logger.info(
      { publishJobId, channel, externalId: result.externalId, externalUrl: result.externalUrl },
      '[publish-worker] Publish job completed successfully',
    );

    // Dispatch webhook for content.published event
    OutboundWebhookService.dispatch(candidateId, 'content.published', {
      jobId: updated.id,
      contentId: updated.contentId,
      channel: updated.channel,
      externalId: result.externalId,
      externalUrl: result.externalUrl,
      publishedAt: updated.publishedAt,
    }).catch((err) => {
      logger.error(
        { err, candidateId, publishJobId },
        '[publish-worker] Failed to dispatch content.published webhook',
      );
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const attemptNumber = (job.attemptsMade || 0) + 1;

    logger.warn(
      { publishJobId, channel, attempt: attemptNumber, error: msg },
      '[publish-worker] Publish job failed',
    );

    // Record failure in the provider registry (for health tracking and backoff)
    providerRegistry.recordFailure(channel);

    // If max retries reached (3 attempts: 0, 1, 2), mark as failed and don't retry
    if (job.attemptsMade >= 2) {
      logger.error(
        { publishJobId, channel, attempts: attemptNumber, error: msg },
        '[publish-worker] Max retries reached. Moving job to failed state.',
      );

      // Update publish job to FAILED status
      await prisma.publishJob.update({
        where: { id: publishJobId },
        data: {
          status: 'FAILED',
          errorMessage: msg,
        },
      });

      // Log the failure for operations team
      logger.error(
        { publishJobId, channel, attempts: attemptNumber, error: msg },
        '[publish-worker] Publish job failed permanently after all retries',
      );

      // Don't throw — job is handled
      return;
    }

    // For retryable errors, throw to let BullMQ handle exponential backoff
    throw err;
  }
};

export const startPublishWorker = () => {
  if (!process.env.REDIS_URL) {
    logger.warn('REDIS_URL not set, Publish worker not started');
    return null;
  }

  const conn = getWorkerConnection();
  if (!conn) {
    logger.warn('Redis connection not available, Publish worker not started');
    return null;
  }

  const worker = new Worker<PublishJobPayload>('publish-jobs', processPublishJob, {
    connection: conn,
    concurrency: 5,
    // Retry configuration: 3 attempts total (initial + 2 retries)
    // With exponential backoff: 1st retry after 5s, 2nd after 25s
  });

  worker.on('completed', (job) => {
    logger.debug({ jobId: job.id }, '[publish-worker] job completed successfully');
  });

  worker.on('failed', (job, err) => {
    logger.error(
      { jobId: job?.id, attemptsMade: job?.attemptsMade, error: err.message },
      '[publish-worker] job failed after all retries',
    );
  });

  worker.on('error', (err) => {
    logger.error({ error: err.message }, '[publish-worker] worker error');
  });

  return {
    worker,
    close: async () => await worker.close(),
  };
};


