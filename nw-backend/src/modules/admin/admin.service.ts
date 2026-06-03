import { SignJWT } from 'jose';
import { Prisma, AddonType } from '@prisma/client';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { OutboundWebhookService } from '../webhooks/outbound.service';
import { logger } from '../../utils/logger';
import { NotFoundError, ValidationError } from '../../utils/errors';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';

export const AdminService = {
  async listCandidates(query: {
    page: number;
    limit: number;
    state?: string;
    planTier?: string;
    isKycVerified?: boolean;
  }) {
    const { page, limit, state, planTier, isKycVerified } = query;
    const where = {
      ...(state && { state }),
      ...(isKycVerified !== undefined && { kycVerified: isKycVerified }),
    };

    const [total, items] = await Promise.all([
      prisma.candidate.count({ where }),
      prisma.candidate.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
        include: {
          subscription: { select: { planTier: true, status: true, currentPeriodEnd: true } },
          _count: { select: { users: true, voters: true, agents: true } },
        },
      }),
    ]);

    const filteredItems = planTier
      ? items.filter((c) => c.subscription?.planTier === planTier)
      : items;

    return { items: filteredItems, meta: buildPaginationMeta(total, page, limit) };
  },

  async getCandidate(id: string) {
    const candidate = await prisma.candidate.findUnique({
      where: { id },
      include: {
        party: true,
        subscription: true,
        users: { select: { id: true, fullName: true, role: true, email: true, isActive: true } },
        _count: { select: { voters: true, agents: true, contents: true, publishJobs: true } },
      },
    });
    if (!candidate) throw new NotFoundError('Candidate');
    return candidate;
  },

  async platformStats() {
    const [
      totalCandidates,
      activeSubs,
      totalVoters,
      totalAgents,
      totalContent,
      totalPublishJobs,
      subsByPlan,
      candidatesByState,
    ] = await Promise.all([
      prisma.candidate.count(),
      prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      prisma.voter.count({ where: { deletedAt: null } }),
      prisma.agent.count({ where: { isActive: true } }),
      prisma.content.count({ where: { deletedAt: null } }),
      prisma.publishJob.count(),
      prisma.subscription.groupBy({ by: ['planTier'], where: { status: 'ACTIVE' }, _count: true }),
      prisma.candidate.groupBy({
        by: ['state'],
        _count: true,
        orderBy: { _count: { state: 'desc' } },
        take: 10,
      }),
    ]);

    return {
      totals: {
        candidates: totalCandidates,
        activeSubscriptions: activeSubs,
        voters: totalVoters,
        agents: totalAgents,
        content: totalContent,
        publishJobs: totalPublishJobs,
      },
      subscriptionsByPlan: subsByPlan.reduce<Record<string, number>>((a, s) => {
        a[s.planTier] = s._count;
        return a;
      }, {}),
      topStates: candidatesByState.map((s) => ({ state: s.state, count: s._count })),
    };
  },

  async suspendCandidate(id: string) {
    const candidate = await prisma.candidate.findUnique({ where: { id } });
    if (!candidate) throw new NotFoundError('Candidate');

    await prisma.$transaction([
      prisma.subscription.updateMany({
        where: { candidateId: id, status: { in: ['ACTIVE', 'TRIALING'] } },
        data: { status: 'SUSPENDED' },
      }),
      prisma.user.updateMany({
        where: { candidateId: id },
        data: { isActive: false },
      }),
    ]);

    // Dispatch webhook for candidate.suspended
    OutboundWebhookService.dispatch(id, 'candidate.suspended', {
      candidateId: id,
      name: candidate.name,
      suspendedAt: new Date(),
    }).catch((err) => {
      logger.error({ err, candidateId: id }, 'Failed to dispatch candidate.suspended webhook');
    });
  },

  async reinstateCandidate(id: string) {
    const candidate = await prisma.candidate.findUnique({ where: { id } });
    if (!candidate) throw new NotFoundError('Candidate');

    await prisma.$transaction([
      prisma.subscription.updateMany({
        where: { candidateId: id, status: 'SUSPENDED' },
        data: { status: 'ACTIVE' },
      }),
      prisma.user.updateMany({
        where: { candidateId: id },
        data: { isActive: true },
      }),
    ]);
  },

  async listAllUsers(query: { page: number; limit: number; role?: string }) {
    const { page, limit, role } = query;
    const where = { ...(role && { role: role as never }) };

    const [total, items] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          candidate: { select: { id: true, name: true, state: true } },
        },
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async impersonateCandidate(
    adminUserId: string,
    adminCandidateId: string,
    targetCandidateId: string,
  ) {
    const [targetCandidate, targetUser] = await Promise.all([
      prisma.candidate.findUnique({ where: { id: targetCandidateId } }),
      prisma.user.findFirst({
        where: { candidateId: targetCandidateId, isActive: true },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    if (!targetCandidate) throw new NotFoundError('Candidate');
    if (!targetUser) throw new NotFoundError('Active user for candidate');

    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    const token = await new SignJWT({
      sub: targetUser.id,
      candidateId: targetCandidateId,
      role: targetUser.role,
      impersonatedBy: adminUserId,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime(expiresAt)
      .sign(new TextEncoder().encode(env.JWT_SECRET));

    const logBase = {
      action: 'IMPERSONATION_STARTED',
      resource: 'candidate',
      resourceId: targetCandidateId,
      metadata: { targetCandidateId, targetUserId: targetUser.id } as Prisma.JsonObject,
    };

    await prisma.auditLog.createMany({
      data: [
        { userId: adminUserId, candidateId: adminCandidateId, ...logBase },
        { userId: adminUserId, candidateId: targetCandidateId, ...logBase },
      ],
    });

    return { token, expiresAt, targetUser: { id: targetUser.id, role: targetUser.role } };
  },

  async grantGoodwillCredits(
    targetCandidateId: string,
    adminUserId: string,
    adminCandidateId: string,
    dto: { type: 'AI_TEXT_PACK' | 'SMS_PACK'; quantity: number; reason: string },
  ) {
    const candidate = await prisma.candidate.findUnique({ where: { id: targetCandidateId } });
    if (!candidate) throw new NotFoundError('Candidate');

    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

    const addon = await prisma.$transaction(async (tx) => {
      const created = await tx.addOn.create({
        data: {
          candidateId: targetCandidateId,
          type: dto.type as AddonType,
          quantity: dto.quantity,
          remaining: dto.quantity,
          priceTotal: 0,
          expiresAt,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: adminUserId,
          candidateId: adminCandidateId,
          action: 'GOODWILL_CREDITS_GRANTED',
          resource: 'add_on',
          resourceId: created.id,
          metadata: {
            targetCandidateId,
            type: dto.type,
            quantity: dto.quantity,
            reason: dto.reason,
          } as Prisma.JsonObject,
        },
      });

      return created;
    });

    return addon;
  },

  async getModerationQueue(query: { page: number; limit: number; flaggedReason?: string }) {
    const { page, limit, flaggedReason } = query;
    const where: any = {
      aiGenerated: true,
      status: 'PENDING_APPROVAL' as never,
      deletedAt: null,
    };

    if (flaggedReason) {
      where.flaggedReason = { contains: flaggedReason, mode: 'insensitive' };
    }

    const [total, items] = await Promise.all([
      prisma.content.count({ where }),
      prisma.content.findMany({
        where,
        orderBy: { createdAt: 'asc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
        include: {
          candidate: { select: { id: true, name: true, state: true } },
          createdBy: { select: { id: true, fullName: true, role: true } },
        },
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async moderationAction(
    contentId: string,
    adminUserId: string,
    adminCandidateId: string,
    dto: { action: 'APPROVE' | 'REJECT'; comment?: string },
  ) {
    const content = await prisma.content.findUnique({ where: { id: contentId } });
    if (!content) throw new NotFoundError('Content');
    if (content.status !== 'PENDING_APPROVAL') {
      throw new ValidationError('Content is not pending approval');
    }

    const newStatus = dto.action === 'APPROVE' ? 'APPROVED' : 'REJECTED';

    await prisma.$transaction([
      prisma.content.update({
        where: { id: contentId },
        data: { status: newStatus as never },
      }),
      prisma.contentApproval.create({
        data: {
          candidateId: content.candidateId,
          contentId,
          reviewerId: adminUserId,
          action: dto.action,
          comment: dto.comment,
        },
      }),
      prisma.auditLog.create({
        data: {
          userId: adminUserId,
          candidateId: adminCandidateId,
          action: `CONTENT_${dto.action}D`,
          resource: 'content',
          resourceId: contentId,
          metadata: { targetCandidateId: content.candidateId, comment: dto.comment } as Prisma.JsonObject,
        },
      }),
    ]);

    return { contentId, status: newStatus };
  },

  async listFeatureFlags(tenantId?: string) {
    return prisma.featureFlag.findMany({
      where: tenantId ? { OR: [{ tenantId }, { tenantId: null }] } : undefined,
      orderBy: { key: 'asc' },
    });
  },

  async setFeatureFlag(
    key: string,
    enabled: boolean,
    adminUserId: string,
    tenantId?: string,
    value?: unknown,
  ) {
    if (!/^[a-z0-9_:]+$/.test(key)) throw new ValidationError('Invalid flag key format');

    return prisma.featureFlag.upsert({
      where: { key },
      update: {
        enabled,
        value: value !== undefined ? (value as never) : undefined,
        tenantId: tenantId ?? null,
        updatedBy: adminUserId,
      },
      create: {
        key,
        enabled,
        value: value !== undefined ? (value as never) : undefined,
        tenantId: tenantId ?? null,
        updatedBy: adminUserId,
      },
    });
  },

  async getAtRiskAreas() {
    const rows = await prisma.$queryRaw<
      {
        candidateId: string;
        geoNodeId: string;
        currentScore: number;
        previousScore: number;
        drop: number;
        computedAt: Date;
      }[]
    >`
      WITH ranked AS (
        SELECT
          "candidateId",
          "geoNodeId",
          "overallScore",
          "computedAt",
          ROW_NUMBER() OVER (PARTITION BY "candidateId", "geoNodeId" ORDER BY "computedAt" DESC) AS rn
        FROM opportunity_indexes
        WHERE "computedAt" >= NOW() - INTERVAL '7 days'
      )
      SELECT
        latest."candidateId",
        latest."geoNodeId",
        latest."overallScore"::float AS "currentScore",
        prev."overallScore"::float   AS "previousScore",
        (prev."overallScore" - latest."overallScore")::float AS drop,
        latest."computedAt"
      FROM ranked latest
      JOIN ranked prev
        ON latest."candidateId" = prev."candidateId"
       AND latest."geoNodeId"   = prev."geoNodeId"
       AND latest.rn = 1
       AND prev.rn   = 2
      WHERE (prev."overallScore" - latest."overallScore") > 15
      ORDER BY drop DESC
    `;

    return rows;
  },
};
