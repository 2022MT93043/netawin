import { prisma } from '../../config/database';
import { cache } from '../../utils/cache';
import { getReportsQueue } from '../../workers/queues';

const CACHE_PREFIX = 'analytics';
const TTL = { SHORT: 300, MEDIUM: 300, LONG: 3600 } as const;

export const AnalyticsService = {
  async overview(candidateId: string, from: Date, to: Date) {
    const key = `${CACHE_PREFIX}:overview:${candidateId}:${from.getTime()}:${to.getTime()}`;
    return cache.getOrSet(key, TTL.MEDIUM, async () => {
      const [
        totalVoters,
        consentedVoters,
        totalAgents,
        activeAgents,
        totalContent,
        publishedContent,
        completedTasks,
        totalTasks,
        publishJobStats,
        supportBreakdown,
      ] = await Promise.all([
        prisma.voter.count({ where: { candidateId, deletedAt: null } }),
        prisma.voter.count({ where: { candidateId, deletedAt: null, consentGiven: true } }),
        prisma.agent.count({ where: { candidateId } }),
        prisma.agent.count({ where: { candidateId, isActive: true } }),
        prisma.content.count({
          where: { candidateId, deletedAt: null, createdAt: { gte: from, lte: to } },
        }),
        prisma.content.count({ where: { candidateId, deletedAt: null, status: 'APPROVED' } }),
        prisma.agentTask.count({
          where: { candidateId, status: 'COMPLETED', updatedAt: { gte: from, lte: to } },
        }),
        prisma.agentTask.count({ where: { candidateId, createdAt: { gte: from, lte: to } } }),
        prisma.publishJob.groupBy({
          by: ['status'],
          where: { candidateId, createdAt: { gte: from, lte: to } },
          _count: true,
        }),
        prisma.voter.groupBy({
          by: ['supportStatus'],
          where: { candidateId, deletedAt: null },
          _count: true,
        }),
      ]);

      return {
        voters: {
          total: totalVoters,
          consented: consentedVoters,
          consentRate: totalVoters ? Math.round((consentedVoters / totalVoters) * 100) : 0,
        },
        agents: { total: totalAgents, active: activeAgents },
        content: { created: totalContent, published: publishedContent },
        tasks: {
          completed: completedTasks,
          total: totalTasks,
          completionRate: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0,
        },
        publishJobs: publishJobStats.reduce<Record<string, number>>((acc, s) => {
          acc[s.status] = s._count;
          return acc;
        }, {}),
        supportBreakdown: supportBreakdown.reduce<Record<string, number>>((acc, s) => {
          acc[s.supportStatus] = s._count;
          return acc;
        }, {}),
      };
    });
  },

  async contentPerformance(
    candidateId: string,
    query: { from: Date; to: Date; channels?: string[]; campaignId?: string },
  ) {
    const { from, to, channels, campaignId } = query;
    const key = `${CACHE_PREFIX}:content:${candidateId}:${from.getTime()}:${to.getTime()}:${channels?.slice().sort().join(',') ?? ''}:${campaignId ?? ''}`;
    return cache.getOrSet(key, TTL.MEDIUM, async () => {
      const jobs = await prisma.publishJob.findMany({
        where: {
          candidateId,
          createdAt: { gte: from, lte: to },
          ...(channels && channels.length > 0 && { channel: { in: channels as never[] } }),
          ...(campaignId && { content: { campaignId } }),
        },
        include: {
          content: { select: { id: true, title: true, type: true } },
        },
        orderBy: { reach: 'desc' },
      });

      const byContent: Record<
        string,
        { title: string; type: string; totalReach: number; jobs: number; channels: string[] }
      > = {};
      for (const job of jobs) {
        const cid = job.contentId;
        if (!byContent[cid]) {
          byContent[cid] = {
            title: job.content.title ?? '',
            type: job.content.type,
            totalReach: 0,
            jobs: 0,
            channels: [],
          };
        }
        byContent[cid]!.totalReach += job.reach ?? 0;
        byContent[cid]!.jobs++;
        if (!byContent[cid]!.channels.includes(job.channel))
          byContent[cid]!.channels.push(job.channel);
      }

      return Object.entries(byContent).map(([id, v]) => ({ id, ...v }));
    });
  },

  async channelAnalytics(candidateId: string, from: Date, to: Date) {
    const key = `${CACHE_PREFIX}:channels:${candidateId}:${from.getTime()}:${to.getTime()}`;
    return cache.getOrSet(key, TTL.MEDIUM, async () => {
      const stats = await prisma.publishJob.groupBy({
        by: ['channel', 'status'],
        where: { candidateId, createdAt: { gte: from, lte: to } },
        _count: true,
        _sum: { reach: true },
      });

      const channels: Record<
        string,
        { jobs: number; published: number; failed: number; totalReach: number }
      > = {};
      for (const s of stats) {
        if (!channels[s.channel])
          channels[s.channel] = { jobs: 0, published: 0, failed: 0, totalReach: 0 };
        channels[s.channel]!.jobs += s._count;
        channels[s.channel]!.totalReach += s._sum.reach ?? 0;
        if (s.status === 'PUBLISHED') channels[s.channel]!.published += s._count;
        if (s.status === 'FAILED') channels[s.channel]!.failed += s._count;
      }

      return channels;
    });
  },

  async voterStats(candidateId: string) {
    const key = `${CACHE_PREFIX}:voters:${candidateId}`;
    return cache.getOrSet(key, TTL.LONG, async () => {
      const [bySupport, byGender, byBooth] = await Promise.all([
        prisma.voter.groupBy({
          by: ['supportStatus'],
          where: { candidateId, deletedAt: null },
          _count: true,
        }),
        prisma.voter.groupBy({
          by: ['gender'],
          where: { candidateId, deletedAt: null },
          _count: true,
        }),
        prisma.voter.groupBy({
          by: ['boothNumber'],
          where: { candidateId, deletedAt: null },
          _count: true,
          orderBy: { _count: { boothNumber: 'desc' } },
          take: 20,
        }),
      ]);

      return {
        bySupport: bySupport.reduce<Record<string, number>>((a, s) => {
          a[s.supportStatus] = s._count;
          return a;
        }, {}),
        byGender: byGender.reduce<Record<string, number>>((a, s) => {
          a[s.gender ?? 'UNKNOWN'] = s._count;
          return a;
        }, {}),
        topBooths: byBooth.map((b) => ({ booth: b.boothNumber ?? 'unknown', count: b._count })),
      };
    });
  },

  async agentPerformance(candidateId: string, from: Date, to: Date) {
    const key = `${CACHE_PREFIX}:agents:${candidateId}:${from.getTime()}:${to.getTime()}`;
    return cache.getOrSet(key, TTL.MEDIUM, async () => {
      const agents = await prisma.agent.findMany({
        where: { candidateId, isActive: true },
        select: { id: true, name: true, level: true, zone: true },
      });

      const [taskStats, voterStats] = await Promise.all([
        prisma.agentTask.groupBy({
          by: ['agentId', 'status'],
          where: { candidateId, createdAt: { gte: from, lte: to } },
          _count: true,
        }),
        prisma.voter.groupBy({
          by: ['agentId'],
          where: { candidateId, deletedAt: null, createdAt: { gte: from, lte: to } },
          _count: true,
        }),
      ]);

      const agentMap = new Map(
        agents.map((a) => [a.id, { ...a, tasksCompleted: 0, tasksPending: 0, votersAdded: 0 }]),
      );

      for (const t of taskStats) {
        if (!t.agentId) continue;
        const a = agentMap.get(t.agentId);
        if (!a) continue;
        if (t.status === 'COMPLETED') a.tasksCompleted += t._count;
        else a.tasksPending += t._count;
      }
      for (const v of voterStats) {
        if (!v.agentId) continue;
        const a = agentMap.get(v.agentId);
        if (a) a.votersAdded = v._count;
      }

      return Array.from(agentMap.values());
    });
  },

  async geoBreakdown(candidateId: string) {
    const key = `${CACHE_PREFIX}:geo:${candidateId}`;
    return cache.getOrSet(key, TTL.LONG, async () => {
      const nodes = await prisma.geoNode.findMany({
        where: { candidateId },
        include: {
          opportunityIndexes: {
            select: { tier: true, overallScore: true },
            take: 1,
            orderBy: { computedAt: 'desc' },
          },
        },
        orderBy: { level: 'asc' },
      });

      return nodes;
    });
  },

  // ── Social Performance ────────────────────────────────────────────────────

  async socialPerformance(
    candidateId: string,
    params: { dateFrom: Date; dateTo: Date; channel?: string },
  ) {
    const dateKey = params.dateFrom.toISOString().split('T')[0];
    const key = `analytics:social:${candidateId}:${params.channel ?? 'all'}:${dateKey}`;
    return cache.getOrSet(key, 6 * TTL.LONG, async () => {
      const jobs = await prisma.publishJob.findMany({
        where: {
          candidateId,
          status: 'PUBLISHED',
          publishedAt: { gte: params.dateFrom, lte: params.dateTo },
          ...(params.channel && { channel: params.channel as never }),
        },
        select: { channel: true, reach: true, impressions: true, engagement: true, publishedAt: true },
        orderBy: { publishedAt: 'asc' },
      });

      // Aggregate by channel + day
      type Row = { channel: string; date: string; reach: number; impressions: number; engagement: number; jobCount: number };
      const buckets = new Map<string, Row>();

      for (const j of jobs) {
        if (!j.publishedAt) continue;
        const date = j.publishedAt.toISOString().split('T')[0]!;
        const k = `${j.channel}|${date}`;
        if (!buckets.has(k)) {
          buckets.set(k, { channel: j.channel, date, reach: 0, impressions: 0, engagement: 0, jobCount: 0 });
        }
        const b = buckets.get(k)!;
        b.reach += j.reach ?? 0;
        b.impressions += j.impressions ?? 0;
        b.engagement += j.engagement ?? 0;
        b.jobCount++;
      }

      return Array.from(buckets.values()).map((r) => ({
        channel: r.channel,
        date: r.date,
        reach: r.reach,
        impressions: r.impressions,
        engagement: r.engagement,
        followerGrowth: null, // not tracked in current schema
        jobCount: r.jobCount,
      }));
    });
  },

  // ── Booth Heatmap ─────────────────────────────────────────────────────────

  async boothHeatmap(candidateId: string) {
    const key = `${CACHE_PREFIX}:booths:${candidateId}`;
    return cache.getOrSet(key, TTL.MEDIUM, async () => {
      const [booths, voterGroups, agentBooths, oppIndexes] = await Promise.all([
        prisma.geoNode.findMany({
          where: { candidateId, level: 'BOOTH' },
          select: { id: true, name: true, boothNumber: true, estimatedVoters: true },
        }),

        prisma.voter.groupBy({
          by: ['boothNumber', 'supportStatus'],
          where: { candidateId, deletedAt: null, boothNumber: { not: null } },
          _count: true,
        }),

        // Unnest boothNumbers array to count agents per booth
        prisma.$queryRaw<Array<{ booth_number: string; agent_count: bigint }>>`
          SELECT UNNEST("boothNumbers") AS booth_number, COUNT(*)::bigint AS agent_count
          FROM agents
          WHERE "candidateId" = ${candidateId}::uuid AND "isActive" = true AND "deletedAt" IS NULL
          GROUP BY booth_number
        `,

        prisma.opportunityIndex.findMany({
          where: { candidateId },
          orderBy: { computedAt: 'desc' },
          distinct: ['geoNodeId'],
          select: { geoNodeId: true, tier: true, overallScore: true },
        }),
      ]);

      // Build lookup maps
      type VoterBucket = { total: number; supporters: number };
      const voterMap = new Map<string, VoterBucket>();
      for (const v of voterGroups) {
        const bn = v.boothNumber!;
        if (!voterMap.has(bn)) voterMap.set(bn, { total: 0, supporters: 0 });
        const b = voterMap.get(bn)!;
        b.total += v._count;
        if (['STRONG_SUPPORTER', 'SUPPORTER'].includes(v.supportStatus as string)) {
          b.supporters += v._count;
        }
      }

      const agentMap = new Map<string, number>(
        agentBooths.map((r) => [r.booth_number, Number(r.agent_count)]),
      );

      const oppMap = new Map(oppIndexes.map((o) => [o.geoNodeId, o]));

      return booths.map((booth) => {
        const bn = booth.boothNumber ?? '';
        const voters = voterMap.get(bn);
        const opp = oppMap.get(booth.id);
        const supporterRate =
          voters && voters.total > 0
            ? Math.round((voters.supporters / voters.total) * 100)
            : null;

        return {
          boothId: booth.id,
          boothNumber: booth.boothNumber,
          name: booth.name,
          estimatedVoters: booth.estimatedVoters,
          supporterRate,
          agentCount: agentMap.get(bn) ?? 0,
          turnoutPercent: null, // requires historical results — omit for live data
          tier: opp?.tier ?? null,
          score: opp ? Number(opp.overallScore) : null,
        };
      });
    });
  },

  // ── Opportunity Trend ─────────────────────────────────────────────────────

  async opportunityTrend(candidateId: string, params: { geoNodeId: string; months: number }) {
    const key = `${CACHE_PREFIX}:opp-trend:${candidateId}:${params.geoNodeId}:${params.months}`;
    return cache.getOrSet(key, TTL.MEDIUM, async () => {
      const since = new Date();
      since.setMonth(since.getMonth() - params.months);

      const rows = await prisma.opportunityIndex.findMany({
        where: {
          candidateId,
          geoNodeId: params.geoNodeId,
          computedAt: { gte: since },
        },
        orderBy: { computedAt: 'asc' },
        select: { computedAt: true, overallScore: true, tier: true },
      });

      return rows.map((r) => ({
        date: r.computedAt,
        score: Number(r.overallScore),
        tier: r.tier,
      }));
    });
  },

  // ── Expenditure ───────────────────────────────────────────────────────────

  async expenditure(candidateId: string) {
    const key = `${CACHE_PREFIX}:expenditure:${candidateId}`;
    return cache.getOrSet(key, TTL.MEDIUM, async () => {
      const [candidate, byCategory] = await Promise.all([
        prisma.candidate.findUnique({
          where: { id: candidateId },
          select: { electionType: true },
        }),
        prisma.expenseLedger.groupBy({
          by: ['category'],
          where: { candidateId },
          _sum: { amount: true },
          orderBy: { _sum: { amount: 'desc' } },
        }),
      ]);

      const ECI_CAPS: Record<string, number> = {
        LOK_SABHA: 9_500_000,
        VIDHAN_SABHA: 4_000_000,
        RAJYA_SABHA: 4_000_000,
        MLC: 2_000_000,
        MUNICIPAL: 1_000_000,
        PANCHAYAT: 500_000,
      };
      const eciCap = ECI_CAPS[candidate?.electionType ?? 'VIDHAN_SABHA'] ?? 4_000_000;
      const totalSpent = byCategory.reduce((sum, c) => sum + (c._sum.amount ?? 0), 0);

      return {
        totalSpent,
        eciCap,
        utilizationPercent: eciCap > 0 ? Math.round((totalSpent / eciCap) * 100) : 0,
        byCategory: byCategory.map((c) => ({ category: c.category, amount: c._sum.amount ?? 0 })),
      };
    });
  },

  // ── Campaign Report (async queue) ─────────────────────────────────────────

  async queueCampaignReport(candidateId: string, requestedBy: string) {
    const queue = getReportsQueue();
    if (!queue) {
      // Queue unavailable — return a no-op response
      return { jobId: null, status: 'unavailable', message: 'Report queue not configured (REDIS_URL missing)' };
    }

    const job = await queue.add('generate-report', { candidateId, requestedBy }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: { age: 86_400 },
      removeOnFail: { age: 7 * 86_400 },
    });

    return { jobId: job.id, status: 'queued' };
  },
};
