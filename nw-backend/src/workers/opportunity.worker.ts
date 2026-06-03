import { Worker } from 'bullmq';
import { getWorkerConnection, getOpportunityQueue, getNotificationsQueue } from './queues';
import { prisma } from '../config/database';
import { logger } from '../utils/logger';

// Reuse the existing recompute logic from geo-opportunity.service
// by duplicating the core algorithm here to avoid circular deps.

function scoreTier(score: number): 'HOT' | 'WARM' | 'COLD' | 'NEUTRAL' {
  if (score >= 75) return 'HOT';
  if (score >= 50) return 'WARM';
  if (score >= 25) return 'COLD';
  return 'NEUTRAL';
}

async function recomputeForCandidate(candidateId: string): Promise<number> {
  const nodes = await prisma.geoNode.findMany({
    where: { candidateId, level: 'BOOTH' },
    include: {
      opportunityIndexes: { take: 1, orderBy: { computedAt: 'desc' } },
      historicalResults: { orderBy: { electionYear: 'desc' }, take: 1 },
    },
  });

  const now = new Date();
  let tierChanges = 0;

  for (const node of nodes) {
    const lastResult = node.historicalResults[0];
    const registeredVoters = node.estimatedVoters ?? 0;

    const turnoutRate =
      registeredVoters > 0 && lastResult?.turnout ? Number(lastResult.turnout) / 100 : 0;
    const marginRatio =
      registeredVoters > 0 && lastResult?.margin
        ? Math.max(0, 1 - Number(lastResult.margin) / registeredVoters)
        : 0.5;

    const score = Math.round((marginRatio * 0.6 + (1 - turnoutRate) * 0.4) * 100);
    const newTier = scoreTier(score);
    const existing = node.opportunityIndexes[0];

    const tierChanged = existing && existing.tier !== newTier;
    if (tierChanged) tierChanges++;

    if (existing) {
      await prisma.opportunityIndex.update({
        where: { id: existing.id },
        data: { tier: newTier, overallScore: score, computedAt: now },
      });
    } else {
      await prisma.opportunityIndex.create({
        data: {
          candidateId,
          geoNodeId: node.id,
          tier: newTier,
          overallScore: score,
          computedAt: now,
        },
      });
    }
  }

  return tierChanges;
}

async function processDailyRecompute(): Promise<void> {
  const candidates = await prisma.candidate.findMany({
    where: { isActive: true, deletedAt: null },
    select: { id: true },
  });

  logger.info({ count: candidates.length }, '[opportunity-worker] starting daily recompute');

  const notifQueue = getNotificationsQueue();
  let totalChanges = 0;

  for (const { id: candidateId } of candidates) {
    try {
      const changes = await recomputeForCandidate(candidateId);
      totalChanges += changes;

      if (changes > 0 && notifQueue) {
        await notifQueue.add('area-brief', { candidateId, tierChanges: changes });
      }
    } catch (err) {
      logger.error({ err, candidateId }, '[opportunity-worker] recompute failed for candidate');
    }
  }

  logger.info({ candidates: candidates.length, tierChanges: totalChanges }, '[opportunity-worker] daily recompute done');
}

export function startOpportunityWorker(): { stop: () => Promise<void>; scheduleDaily: () => void } | null {
  const conn = getWorkerConnection();
  if (!conn) {
    logger.info('[opportunity-worker] disabled — REDIS_URL not set');
    return null;
  }

  const worker = new Worker(
    'opportunity-compute',
    async (job) => {
      if (job.name === 'daily-recompute') {
        await processDailyRecompute();
      } else {
        logger.warn({ jobName: job.name }, '[opportunity-worker] unknown job type');
      }
    },
    { connection: conn, concurrency: 1 },
  );

  worker.on('completed', (job) => logger.info({ jobId: job.id }, '[opportunity-worker] done'));
  worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err }, '[opportunity-worker] failed'));
  worker.on('error', (err) => logger.error({ err }, '[opportunity-worker] error'));

  logger.info('[opportunity-worker] started');

  function scheduleDaily(): void {
    const queue = getOpportunityQueue();
    if (!queue) return;
    // Daily at 02:00 IST (20:30 UTC previous day)
    queue.add('daily-recompute', {}, {
      repeat: { pattern: '30 20 * * *', tz: 'UTC' },
      jobId: 'opportunity-daily-recompute',
    }).catch((err) => logger.error({ err }, '[opportunity-worker] failed to schedule daily job'));
  }

  return { stop: () => worker.close(), scheduleDaily };
}
