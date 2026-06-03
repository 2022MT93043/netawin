import { Prisma, WatchPriority } from '@prisma/client';
import { prisma } from '../../config/database';
import { cache } from '../../utils/cache';
import { logger } from '../../utils/logger';
import { OutboundWebhookService } from '../webhooks/outbound.service';
import { NotFoundError, ValidationError } from '../../utils/errors';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';

export const GeoOpportunityService = {
  // ── GeoNodes ─────────────────────────────────────────────────────────────────

  async listNodes(candidateId: string, parentId?: string) {
    return prisma.geoNode.findMany({
      where: {
        candidateId,
        ...(parentId ? { parentId } : { parentId: null }),
      },
      include: {
        opportunityIndexes: {
          select: { tier: true, overallScore: true },
          take: 1,
          orderBy: { computedAt: 'desc' },
        },
        _count: { select: { children: true, microZones: true } },
      },
      orderBy: { name: 'asc' },
    });
  },

  async getNode(id: string, candidateId: string) {
    return cache.getOrSet(`geo:node:${id}`, 24 * 3600, async () => {
      const node = await prisma.geoNode.findFirst({
        where: { id, candidateId },
        include: {
          parent: { select: { id: true, name: true, level: true } },
          children: { select: { id: true, name: true, level: true, boothNumber: true } },
          microZones: true,
          opportunityIndexes: { orderBy: { computedAt: 'desc' }, take: 1 },
        },
      });
      if (!node) throw new NotFoundError('GeoNode');
      return node;
    });
  },

  async createNode(
    candidateId: string,
    data: {
      parentId?: string;
      level: string;
      name: string;
      code?: string;
      boothNumber?: string;
      address?: string;
      estimatedVoters?: number;
      geoPolygon?: Record<string, unknown>;
      centroidLat?: number;
      centroidLng?: number;
    },
  ) {
    const node = await prisma.geoNode.create({
      data: {
        ...data,
        candidateId,
        level: data.level as never,
        geoPolygon: (data.geoPolygon as Prisma.InputJsonValue) ?? Prisma.JsonNull,
      },
    });

    if (node.parentId) {
      await cache.invalidatePattern(`geo:children:${node.parentId}:*`);
    }

    return node;
  },

  async updateNode(id: string, candidateId: string, data: Record<string, unknown>) {
    const node = await prisma.geoNode.findFirst({ where: { id, candidateId } });
    if (!node) throw new NotFoundError('GeoNode');
    if (data.level) data.level = data.level as never;
    const oldParentId = node.parentId;
    const updated = await prisma.geoNode.update({ where: { id }, data });
    const newParentId = typeof data.parentId === 'string' ? data.parentId : oldParentId;

    const invalidations = [
      cache.invalidate(`geo:node:${id}`),
      cache.invalidate(`geo:ancestors:${id}`),
      cache.invalidatePattern(`geo:children:${oldParentId ?? id}:*`),
    ];

    if (newParentId && newParentId !== oldParentId) {
      invalidations.push(cache.invalidatePattern(`geo:children:${newParentId}:*`));
    }

    await Promise.all(invalidations);
    return updated;
  },

  async deleteNode(id: string, candidateId: string) {
    const node = await prisma.geoNode.findFirst({
      where: { id, candidateId },
      include: { _count: { select: { children: true } } },
    });
    if (!node) throw new NotFoundError('GeoNode');
    if (node._count.children > 0) {
      throw new Error('Cannot delete a node with children. Delete children first.');
    }
    await prisma.geoNode.delete({ where: { id } });
    await Promise.all([
      cache.invalidate(`geo:node:${id}`),
      cache.invalidate(`geo:ancestors:${id}`),
      cache.invalidatePattern(`geo:children:${node.parentId ?? id}:*`),
    ]);
  },

  // ── Opportunity Index ─────────────────────────────────────────────────────────

  async listOpportunities(candidateId: string, tier?: string) {
    return prisma.opportunityIndex.findMany({
      where: {
        candidateId,
        ...(tier && { tier: tier as never }),
      },
      include: {
        geoNode: { select: { id: true, name: true, level: true, boothNumber: true } },
      },
      orderBy: { overallScore: 'desc' },
    });
  },

  async getNodeOpportunityIndex(nodeId: string, candidateId: string, actorId?: string) {
    const cacheKey = `opp:node:${nodeId}:${actorId ?? 'all'}`;
    return cache.getOrSet(cacheKey, 3600, async () => {
      return prisma.opportunityIndex.findFirst({
        where: { geoNodeId: nodeId, candidateId },
        orderBy: { computedAt: 'desc' },
      });
    });
  },

  // ── AreaWatch ─────────────────────────────────────────────────────────────

  async listAreaWatches(candidateId: string, query: { page: number; limit: number }) {
    const { page, limit } = query;
    const where = { candidateId, isActive: true };

    const [total, items] = await Promise.all([
      prisma.areaWatch.count({ where }),
      prisma.areaWatch.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
        include: {
          plans: { select: { id: true, targetDate: true, status: true }, orderBy: { createdAt: 'desc' }, take: 1 },
          _count: { select: { plans: true } },
        },
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async createAreaWatch(
    candidateId: string,
    data: { geoNodeIds: string[]; priority: 'PRIMARY' | 'SECONDARY' | 'EXPLORE' },
  ) {
    // Validate that all geoNodeIds belong to this candidate (or are shared nodes)
    const nodeCount = await prisma.geoNode.count({
      where: { id: { in: data.geoNodeIds }, OR: [{ candidateId }, { candidateId: null }] },
    });
    if (nodeCount !== data.geoNodeIds.length) {
      throw new ValidationError('One or more geoNodeIds are invalid');
    }

    return prisma.areaWatch.create({
      data: {
        candidateId,
        geoNodeIds: data.geoNodeIds,
        priority: data.priority as WatchPriority,
      },
    });
  },

  async updateAreaWatch(
    id: string,
    candidateId: string,
    data: { geoNodeIds?: string[]; priority?: 'PRIMARY' | 'SECONDARY' | 'EXPLORE' },
  ) {
    const watch = await prisma.areaWatch.findFirst({ where: { id, candidateId } });
    if (!watch) throw new NotFoundError('AreaWatch');

    return prisma.areaWatch.update({
      where: { id },
      data: {
        ...(data.geoNodeIds && { geoNodeIds: data.geoNodeIds }),
        ...(data.priority && { priority: data.priority as WatchPriority }),
      },
    });
  },

  async deactivateAreaWatch(id: string, candidateId: string) {
    const watch = await prisma.areaWatch.findFirst({ where: { id, candidateId } });
    if (!watch) throw new NotFoundError('AreaWatch');

    await prisma.areaWatch.update({ where: { id }, data: { isActive: false } });
    await cache.invalidate(`area-watch:${id}:brief`);
  },

  // ── AreaPlan ──────────────────────────────────────────────────────────────

  async createAreaPlan(
    areaWatchId: string,
    candidateId: string,
    data: {
      targetDate: Date;
      milestones: Array<{ title: string; dueDate: string; ownerId?: string; status: string }>;
      kpis: Array<{ metric: string; targetValue: number; unit: string }>;
      budgetEstimate?: number;
    },
  ) {
    const watch = await prisma.areaWatch.findFirst({ where: { id: areaWatchId, candidateId } });
    if (!watch) throw new NotFoundError('AreaWatch');

    return prisma.areaPlan.create({
      data: {
        areaWatchId,
        candidateId,
        targetDate: data.targetDate,
        milestones: data.milestones as unknown as Prisma.JsonArray,
        kpis: data.kpis as unknown as Prisma.JsonArray,
        budgetEstimate: data.budgetEstimate,
      },
    });
  },

  async updateAreaPlan(
    areaWatchId: string,
    planId: string,
    candidateId: string,
    data: {
      milestones?: Array<{ title: string; dueDate: string; ownerId?: string; status: string }>;
      kpis?: Array<{ metric: string; targetValue: number; unit: string }>;
      status?: string;
      budgetEstimate?: number;
      targetDate?: Date;
    },
  ) {
    const plan = await prisma.areaPlan.findFirst({
      where: { id: planId, areaWatchId, candidateId },
    });
    if (!plan) throw new NotFoundError('AreaPlan');

    return prisma.areaPlan.update({
      where: { id: planId },
      data: {
        ...(data.milestones && { milestones: data.milestones as unknown as Prisma.JsonArray }),
        ...(data.kpis && { kpis: data.kpis as unknown as Prisma.JsonArray }),
        ...(data.status && { status: data.status }),
        ...(data.budgetEstimate !== undefined && { budgetEstimate: data.budgetEstimate }),
        ...(data.targetDate && { targetDate: data.targetDate }),
      },
    });
  },

  // ── Daily Area Brief ──────────────────────────────────────────────────────

  async getAreaBrief(id: string, candidateId: string) {
    const watch = await prisma.areaWatch.findFirst({ where: { id, candidateId, isActive: true } });
    if (!watch) throw new NotFoundError('AreaWatch');

    return cache.getOrSet(`area-watch:${id}:brief`, 6 * 3600, async () => {
    const [latestScores, previousScores] = await Promise.all([
      prisma.opportunityIndex.findMany({
        where: { candidateId, geoNodeId: { in: watch.geoNodeIds } },
        orderBy: { computedAt: 'desc' },
        distinct: ['geoNodeId'],
        include: { geoNode: { select: { id: true, name: true, level: true, boothNumber: true } } },
      }),
      prisma.opportunityIndex.findMany({
        where: { candidateId, geoNodeId: { in: watch.geoNodeIds } },
        orderBy: { computedAt: 'desc' },
        skip: watch.geoNodeIds.length,
        take: watch.geoNodeIds.length,
      }),
    ]);

    const previousMap = new Map(previousScores.map((p) => [p.geoNodeId, p]));

    const nodeInsights = latestScores.map((curr) => {
      const prev = previousMap.get(curr.geoNodeId);
      const scoreDelta = prev
        ? Number(curr.overallScore) - Number(prev.overallScore)
        : null;

      return {
        geoNodeId: curr.geoNodeId,
        geoNode: curr.geoNode,
        tier: curr.tier,
        overallScore: Number(curr.overallScore),
        scoreDelta,
        trendDirection: scoreDelta == null ? 'UNKNOWN' : scoreDelta > 0 ? 'UP' : scoreDelta < 0 ? 'DOWN' : 'STABLE',
        recommendation: curr.recommendation,
        computedAt: curr.computedAt,
      };
    });

    const topRecommendations = nodeInsights
      .filter((n) => n.recommendation)
      .sort((a, b) => b.overallScore - a.overallScore)
      .slice(0, 5)
      .map((n) => ({ geoNode: n.geoNode, recommendation: n.recommendation }));

    const brief = {
      areaWatchId: id,
      priority: watch.priority,
      watchedNodeCount: watch.geoNodeIds.length,
      nodeInsights,
      topRecommendations,
      intelEvents: [],
      generatedAt: new Date(),
    };

    return brief;
    }); // end cache.getOrSet
  },

  // ── Heatmap ───────────────────────────────────────────────────────────────

  async getHeatmap(params: {
    candidateId: string;
    rootNodeId: string;
    level: string;
    actorId?: string;
  }) {
    const cacheKey = `opp:heatmap:${params.rootNodeId}:${params.level}:${params.actorId ?? 'all'}`;
    return cache.getOrSet(cacheKey, 3600, async () => {

    // Recursive CTE to find all descendants at the requested level
    type DescendantRow = {
      id: string;
      name: string;
      booth_number: string | null;
      centroid_lat: string | null;
      centroid_lng: string | null;
    };

    const descendants = await prisma.$queryRaw<DescendantRow[]>`
      WITH RECURSIVE subtree AS (
        SELECT id, name, "boothNumber" AS booth_number, "centroidLat" AS centroid_lat, "centroidLng" AS centroid_lng, level
        FROM geo_nodes
        WHERE id = ${params.rootNodeId}::uuid

        UNION ALL

        SELECT g.id, g.name, g."boothNumber", g."centroidLat", g."centroidLng", g.level
        FROM geo_nodes g
        INNER JOIN subtree s ON g."parentId" = s.id
      )
      SELECT id, name, booth_number, centroid_lat, centroid_lng
      FROM subtree
      WHERE level = ${params.level}
    `;

    if (descendants.length === 0) return [];

    const nodeIds = descendants.map((d) => d.id);

    const indexes = await prisma.opportunityIndex.findMany({
      where: { candidateId: params.candidateId, geoNodeId: { in: nodeIds } },
      orderBy: { computedAt: 'desc' },
      distinct: ['geoNodeId'],
    });

    const indexMap = new Map(indexes.map((i) => [i.geoNodeId, i]));

    const tiles = descendants.map((node) => {
      const idx = indexMap.get(node.id);
      const score = idx ? Number(idx.overallScore) : 0;
      const effortApplied = idx?.agentCoverageScore ? Number(idx.agentCoverageScore) : 0;
      const oppEffortGap = Math.max(0, score - effortApplied);

      return {
        geoNodeId: node.id,
        name: node.name,
        boothNumber: node.booth_number,
        lat: node.centroid_lat ? Number(node.centroid_lat) : null,
        lng: node.centroid_lng ? Number(node.centroid_lng) : null,
        score,
        tier: idx?.tier ?? null,
        effortApplied,
        oppEffortGap,
      };
    });

    return tiles;
    }); // end cache.getOrSet
  },

  // ── Recommendations ───────────────────────────────────────────────────────

  async getRecommendations(candidateId: string) {
    // Top 10 under-served high-opportunity nodes (HOT = HIGH_OPPORTUNITY, WARM = SWING_FOCUS)
    const indexes = await prisma.opportunityIndex.findMany({
      where: {
        candidateId,
        tier: { in: ['HOT', 'WARM'] as never[] },
      },
      orderBy: [{ overallScore: 'desc' }],
      take: 50,
      distinct: ['geoNodeId'],
      include: {
        geoNode: { select: { id: true, name: true, level: true, boothNumber: true, centroidLat: true, centroidLng: true } },
      },
    });

    // Sort by oppEffortGap descending, take top 10
    const withGap = indexes.map((idx) => ({
      id: idx.geoNodeId,
      geoNodeId: idx.geoNodeId,
      geoNode: idx.geoNode,
      tier: idx.tier,
      score: Number(idx.overallScore),
      effortApplied: idx.agentCoverageScore ? Number(idx.agentCoverageScore) : 0,
      oppEffortGap: Math.max(0, Number(idx.overallScore) - (idx.agentCoverageScore ? Number(idx.agentCoverageScore) : 0)),
      recommendation: idx.recommendation,
    }));

    withGap.sort((a, b) => b.oppEffortGap - a.oppEffortGap);

    // Exclude nodes where feedback = done
    const dismissed = await prisma.recommendationFeedback.findMany({
      where: { candidateId, status: 'done' },
      select: { geoNodeId: true },
    });
    const dismissedSet = new Set(dismissed.map((d) => d.geoNodeId));

    return withGap.filter((r) => !dismissedSet.has(r.geoNodeId)).slice(0, 10);
  },

  async saveRecommendationFeedback(
    candidateId: string,
    geoNodeId: string,
    status: 'done' | 'snoozed' | 'not_applicable',
  ) {
    const node = await prisma.geoNode.findFirst({
      where: { id: geoNodeId, OR: [{ candidateId }, { candidateId: null }] },
    });
    if (!node) throw new NotFoundError('GeoNode');

    return prisma.recommendationFeedback.upsert({
      where: { candidateId_geoNodeId: { candidateId, geoNodeId } },
      create: { candidateId, geoNodeId, status },
      update: { status },
    });
  },
  async listRecommendationFeedbacks(candidateId: string, geoNodeId: string) {
    const node = await prisma.geoNode.findFirst({
      where: { id: geoNodeId, OR: [{ candidateId }, { candidateId: null }] },
    });
    if (!node) throw new NotFoundError('GeoNode');

    return prisma.recommendationFeedback.findMany({
      where: { candidateId, geoNodeId },
      orderBy: { createdAt: 'desc' },
    });
  },
  // ── What-If Simulator ─────────────────────────────────────────────────────

  async whatIfSimulate(params: {
    candidateId: string;
    geoNodeId: string;
    hypotheticalInputs: {
      agentCount?: number;
      contentReach?: number;
      eventCount?: number;
    };
  }) {
    const current = await prisma.opportunityIndex.findFirst({
      where: { candidateId: params.candidateId, geoNodeId: params.geoNodeId },
      orderBy: { computedAt: 'desc' },
    });

    const currentScore = current ? Number(current.overallScore) : 0;

    // Sub-scores (use existing or default)
    const voterDensity = current?.voterDensityScore ? Number(current.voterDensityScore) : currentScore;
    const historicalMargin = current?.historicalMarginScore ? Number(current.historicalMarginScore) : currentScore;
    const competitorStrength = current?.competitorStrengthScore ? Number(current.competitorStrengthScore) : 50;
    const agentCoverage = current?.agentCoverageScore ? Number(current.agentCoverageScore) : 0;
    const supporterRate = current?.supporterRateScore ? Number(current.supporterRateScore) : 50;

    const { agentCount = 0, contentReach = 0, eventCount = 0 } = params.hypotheticalInputs;

    // Apply hypothetical deltas
    const newAgentCoverage = Math.min(100, agentCoverage + agentCount * 5);
    const newSupporterRate = Math.min(100, supporterRate + contentReach / 500 + eventCount * 3);

    // Weighted average matching recomputeOpportunities logic (simplified)
    const projectedScore = Math.round(
      voterDensity * 0.2 +
      historicalMargin * 0.25 +
      (100 - competitorStrength) * 0.2 +
      newAgentCoverage * 0.2 +
      newSupporterRate * 0.15,
    );

    const clampedScore = Math.min(100, Math.max(0, projectedScore));
    const projectedTier =
      clampedScore >= 75 ? 'HOT' : clampedScore >= 50 ? 'WARM' : clampedScore >= 25 ? 'COLD' : 'NEUTRAL';

    return {
      geoNodeId: params.geoNodeId,
      currentScore,
      projectedScore: clampedScore,
      scoreDelta: clampedScore - currentScore,
      tier: current?.tier ?? null,
      projectedTier,
    };
  },

  // ── Node Ancestors + Children ─────────────────────────────────────────────

  async getNodeAncestors(id: string, candidateId: string) {
    return cache.getOrSet(`geo:ancestors:${id}`, 24 * 3600, async () => {
      const startNode = await prisma.geoNode.findFirst({
        where: { id, OR: [{ candidateId }, { candidateId: null }] },
      });
      if (!startNode) throw new NotFoundError('GeoNode');

      const ancestors: typeof startNode[] = [];
      let current = startNode;

      while (current.parentId) {
        const parent = await prisma.geoNode.findUnique({ where: { id: current.parentId } });
        if (!parent) break;
        ancestors.push(parent);
        current = parent;
      }

      return ancestors.reverse(); // root first
    });
  },

  async getNodeChildren(
    id: string,
    candidateId: string,
    query: { page: number; limit: number },
  ) {
    const { page, limit } = query;
    const cacheKey = `geo:children:${id}:nodes:${page}:${limit}`;
    return cache.getOrSet(cacheKey, 6 * 3600, async () => {
      const node = await prisma.geoNode.findFirst({
        where: { id, OR: [{ candidateId }, { candidateId: null }] },
      });
      if (!node) throw new NotFoundError('GeoNode');

      const where = { parentId: id };

      const [total, items] = await Promise.all([
        prisma.geoNode.count({ where }),
        prisma.geoNode.findMany({
          where,
          orderBy: { name: 'asc' },
          skip: getPaginationOffset(page, limit),
          take: limit,
          include: {
            opportunityIndexes: {
              select: { tier: true, overallScore: true },
              take: 1,
              orderBy: { computedAt: 'desc' },
            },
            _count: { select: { children: true } },
          },
        }),
      ]);

      return { items, meta: buildPaginationMeta(total, page, limit) };
    });
  },

  async recomputeOpportunities(candidateId: string) {
    const nodes = await prisma.geoNode.findMany({
      where: { candidateId, level: 'BOOTH' },
      include: {
        opportunityIndexes: { take: 1 },
        historicalResults: { orderBy: { electionYear: 'desc' }, take: 1 },
      },
    });

    const updates: Array<Promise<unknown>> = [];
    const tierChanges: Array<{ boothId: string; oldTier: string | null; newTier: string }> = [];

    for (const node of nodes) {
      const lastResult = node.historicalResults[0];
      const registeredVoters = node.estimatedVoters ?? 0;

      const turnoutRate =
        registeredVoters > 0 && lastResult?.turnout ? Number(lastResult.turnout) / 100 : 0;
      const marginRatio =
        registeredVoters > 0 && lastResult?.margin
          ? Math.max(0, 1 - lastResult.margin / registeredVoters)
          : 0.5;
      const score = Math.round((marginRatio * 0.6 + (1 - turnoutRate) * 0.4) * 100);
      const oppTier = score >= 75 ? 'HOT' : score >= 50 ? 'WARM' : score >= 25 ? 'COLD' : 'NEUTRAL';
      const now = new Date();

      const existing = node.opportunityIndexes[0];
      if (existing) {
        const oldTier = existing.tier;
        if (oldTier !== oppTier) {
          tierChanges.push({ boothId: node.id, oldTier, newTier: oppTier });
        }
        updates.push(
          prisma.opportunityIndex.update({
            where: { id: existing.id },
            data: { tier: oppTier as never, overallScore: score, computedAt: now },
          }),
        );
      } else {
        tierChanges.push({ boothId: node.id, oldTier: null, newTier: oppTier });
        updates.push(
          prisma.opportunityIndex.create({
            data: {
              candidateId,
              geoNodeId: node.id,
              tier: oppTier as never,
              overallScore: score,
              computedAt: now,
            },
          }),
        );
      }
    }

    await Promise.all(updates);

    // Dispatch webhook for each tier change
    for (const change of tierChanges) {
      OutboundWebhookService.dispatch(candidateId, 'opportunity.tier_changed', {
        boothId: change.boothId,
        oldTier: change.oldTier,
        newTier: change.newTier,
        changedAt: new Date(),
      }).catch((err) => {
        logger.error(
          { err, candidateId, boothId: change.boothId },
          'Failed to dispatch opportunity.tier_changed webhook',
        );
      });
    }

    await Promise.all([
      cache.invalidatePattern(`opp:heatmap:*`),
      cache.invalidatePattern(`opp:node:*`),
    ]);
    return { nodesProcessed: nodes.length, tierChanges: tierChanges.length };
  },
};
