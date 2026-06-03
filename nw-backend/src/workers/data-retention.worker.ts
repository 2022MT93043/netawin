import { Worker } from 'bullmq';
import { getWorkerConnection, getDataRetentionQueue } from './queues';
import { prisma } from '../config/database';
import { logger } from '../utils/logger';

async function purgeExpiredData(): Promise<void> {
  const now = new Date();

  // Soft-delete candidates inactive for 270+ days
  const accountCutoff = new Date(now);
  accountCutoff.setDate(accountCutoff.getDate() - 270);
  const expiredCandidates = await prisma.candidate.updateMany({
    where: { isActive: true, updatedAt: { lt: accountCutoff }, deletedAt: null },
    data: { isActive: false, deletedAt: now },
  });
  if (expiredCandidates.count > 0) {
    logger.info({ count: expiredCandidates.count }, '[data-retention] soft-deleted expired candidates');
  }

  // Hard-delete voters that were soft-deleted 90+ days ago (PII purge post-result)
  const voterCutoff = new Date(now);
  voterCutoff.setDate(voterCutoff.getDate() - 90);
  const purgedVoters = await prisma.voter.deleteMany({
    where: { deletedAt: { lt: voterCutoff } },
  });
  if (purgedVoters.count > 0) {
    logger.info({ count: purgedVoters.count }, '[data-retention] purged voter PII');
  }

  // Purge AI guardrail logs older than 12 months
  const logCutoff = new Date(now);
  logCutoff.setFullYear(logCutoff.getFullYear() - 1);
  const purgedLogs = await prisma.aiGuardrailLog.deleteMany({
    where: { createdAt: { lt: logCutoff } },
  });
  if (purgedLogs.count > 0) {
    logger.info({ count: purgedLogs.count }, '[data-retention] purged AI guardrail logs');
  }

  // Purge read notifications older than 30 days
  const notifCutoff = new Date(now);
  notifCutoff.setDate(notifCutoff.getDate() - 30);
  const purgedNotifs = await prisma.notification.deleteMany({
    where: { createdAt: { lt: notifCutoff }, isRead: true },
  });
  if (purgedNotifs.count > 0) {
    logger.info({ count: purgedNotifs.count }, '[data-retention] purged old read notifications');
  }

  // Purge old webhook delivery logs (6 months)
  const webhookCutoff = new Date(now);
  webhookCutoff.setMonth(webhookCutoff.getMonth() - 6);
  const purgedWebhookLogs = await prisma.webhookDeliveryLog.deleteMany({
    where: { createdAt: { lt: webhookCutoff } },
  });
  if (purgedWebhookLogs.count > 0) {
    logger.info({ count: purgedWebhookLogs.count }, '[data-retention] purged old webhook logs');
  }

  logger.info('[data-retention] purge-expired-data complete');
}

async function processErasureRequest(data: {
  requestId: string;
  mobile: string;
  candidateId: string;
}): Promise<void> {
  const { requestId, mobile, candidateId } = data;

  await prisma.$transaction(async (tx) => {
    await tx.erasureRequest.update({ where: { id: requestId }, data: { status: 'PROCESSING' } });

    const voters = await tx.voter.findMany({
      where: { candidateId, phone: mobile },
      select: { id: true },
    });
    const voterIds = voters.map((v) => v.id);

    if (voterIds.length > 0) {
      await tx.voterSurveyResponse.updateMany({
        where: { candidateId, voterId: { in: voterIds } },
        data: { deletedAt: new Date() },
      });
      await tx.voter.deleteMany({ where: { candidateId, id: { in: voterIds } } });
    }

    await tx.erasureRequest.update({ where: { id: requestId }, data: { status: 'COMPLETED' } });
  });

  logger.info({ mobile, candidateId }, '[data-retention] DPDP erasure processed');
}

export function startDataRetentionWorker(): { stop: () => Promise<void>; scheduleDaily: () => void } | null {
  const conn = getWorkerConnection();
  if (!conn) {
    logger.info('[data-retention-worker] disabled — REDIS_URL not set');
    return null;
  }

  const worker = new Worker(
    'data-retention',
    async (job) => {
      switch (job.name) {
        case 'purge-expired-data':
          await purgeExpiredData();
          break;
        case 'process-erasure':
          await processErasureRequest(job.data as Parameters<typeof processErasureRequest>[0]);
          break;
        default:
          logger.warn({ jobName: job.name }, '[data-retention-worker] unknown job type');
      }
    },
    { connection: conn, concurrency: 1 },
  );

  worker.on('completed', (job) => logger.info({ jobId: job.id, name: job.name }, '[data-retention-worker] done'));
  worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err }, '[data-retention-worker] failed'));
  worker.on('error', (err) => logger.error({ err }, '[data-retention-worker] error'));

  logger.info('[data-retention-worker] started');

  function scheduleDaily(): void {
    const queue = getDataRetentionQueue();
    if (!queue) return;
    // Daily at 03:00 IST (21:30 UTC previous day)
    queue
      .add('purge-expired-data', {}, { repeat: { pattern: '30 21 * * *', tz: 'UTC' }, jobId: 'purge-expired-data-daily' })
      .catch((err) => logger.error({ err }, '[data-retention-worker] failed to schedule daily job'));
  }

  return { stop: () => worker.close(), scheduleDaily };
}
