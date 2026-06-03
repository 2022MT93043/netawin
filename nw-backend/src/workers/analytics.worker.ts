import { Worker } from 'bullmq';
import { getWorkerConnection, getAnalyticsQueue } from './queues';
import { prisma } from '../config/database';
import { logger } from '../utils/logger';

async function processSocialPoll(): Promise<void> {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  // Aggregate publish_jobs stats per candidate for jobs published today
  const rows = await prisma.publishJob.groupBy({
    by: ['candidateId'],
    where: { publishedAt: { gte: today }, status: 'PUBLISHED' },
    _sum: { reach: true, impressions: true, engagement: true },
    _count: { id: true },
  });

  for (const row of rows) {
    await prisma.analyticsSnapshot.upsert({
      where: { candidateId_date: { candidateId: row.candidateId, date: today } },
      create: {
        candidateId: row.candidateId,
        date: today,
        reach: row._sum.reach ?? 0,
        impressions: row._sum.impressions ?? 0,
        engagement: row._sum.engagement ?? 0,
        posts: row._count.id,
      },
      update: {
        reach: row._sum.reach ?? 0,
        impressions: row._sum.impressions ?? 0,
        engagement: row._sum.engagement ?? 0,
        posts: row._count.id,
      },
    });
  }

  logger.info({ snapshots: rows.length }, '[analytics-worker] social-poll complete');
}

export function startAnalyticsWorker(): { stop: () => Promise<void>; scheduleDaily: () => void } | null {
  const conn = getWorkerConnection();
  if (!conn) {
    logger.info('[analytics-worker] disabled — REDIS_URL not set');
    return null;
  }

  const worker = new Worker(
    'analytics-ingest',
    async (job) => {
      if (job.name === 'social-poll') {
        await processSocialPoll();
      } else {
        logger.warn({ jobName: job.name }, '[analytics-worker] unknown job type');
      }
    },
    { connection: conn, concurrency: 1 },
  );

  worker.on('completed', (job) => logger.info({ jobId: job.id, name: job.name }, '[analytics-worker] done'));
  worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err }, '[analytics-worker] failed'));
  worker.on('error', (err) => logger.error({ err }, '[analytics-worker] error'));

  logger.info('[analytics-worker] started');

  function scheduleDaily(): void {
    const queue = getAnalyticsQueue();
    if (!queue) return;
    // Daily at 08:00 IST (02:30 UTC)
    queue
      .add('social-poll', {}, {
        repeat: { pattern: '30 2 * * *', tz: 'UTC' },
        jobId: 'social-poll-daily',
      })
      .catch((err) => logger.error({ err }, '[analytics-worker] failed to schedule daily job'));
  }

  return { stop: () => worker.close(), scheduleDaily };
}
