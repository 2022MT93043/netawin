import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { NotFoundError, AuthorizationError, ValidationError } from '../../utils/errors';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';
import { getPublishQueue } from '../../workers/queues';

// Check if current time is within the MCC silent period for this candidate
async function assertNotSilentPeriod(candidateId: string): Promise<void> {
  const now = new Date();
  const silentEvent = await prisma.calendarEvent.findFirst({
    where: {
      candidateId,
      type: 'SILENT_PERIOD',
      status: 'CONFIRMED',
      date: { lte: now },
      endDate: { gte: now },
    },
  });
  if (silentEvent) {
    throw new AuthorizationError(
      `Publishing is blocked during the MCC silent period (ends ${silentEvent.endDate?.toISOString()})`,
    );
  }
}

export const PublishingService = {
  // ── Publish Jobs ─────────────────────────────────────────────────────────────

  async schedulePublish(
    candidateId: string,
    data: {
      contentId: string;
      channels: string[];
      scheduledAt: Date;
      channelOptions?: Record<string, unknown>;
    },
  ) {
    await assertNotSilentPeriod(candidateId);

    const content = await prisma.content.findFirst({
      where: { id: data.contentId, candidateId, deletedAt: null, status: 'APPROVED' },
    });
    if (!content) throw new NotFoundError('Approved content');

    const jobs = await prisma.$transaction(
      data.channels.map((channel) =>
        prisma.publishJob.create({
          data: {
            candidateId,
            contentId: data.contentId,
            channel: channel as never,
            status: 'SCHEDULED',
            scheduledAt: data.scheduledAt,
            channelOptions: (data.channelOptions as Prisma.InputJsonValue) ?? Prisma.JsonNull,
          },
        }),
      ),
    );

    // Enqueue each job for background processing (no-op if REDIS_URL is not set)
    const queue = getPublishQueue();
    if (queue) {
      const delayMs = Math.max(0, data.scheduledAt.getTime() - Date.now());
      await Promise.all(
        jobs.map((job) =>
          queue.add(
            'publish',
            { publishJobId: job.id, channel: job.channel, contentId: data.contentId, candidateId },
            { delay: delayMs, jobId: job.id },
          ),
        ),
      );
    }

    return jobs;
  },

  async listJobs(
    candidateId: string,
    query: {
      page: number;
      limit: number;
      channel?: string;
      status?: string;
      from?: Date;
      to?: Date;
    },
  ) {
    const { page, limit, channel, status, from, to } = query;
    const where = {
      candidateId,
      ...(channel && { channel: channel as never }),
      ...(status && { status: status as never }),
      ...(from || to
        ? { scheduledAt: { ...(from && { gte: from }), ...(to && { lte: to }) } }
        : {}),
    };

    const [total, items] = await Promise.all([
      prisma.publishJob.count({ where }),
      prisma.publishJob.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
        include: {
          content: { select: { id: true, title: true, type: true, thumbnailUrl: true } },
        },
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async getJob(id: string, candidateId: string) {
    const job = await prisma.publishJob.findFirst({
      where: { id, candidateId },
      include: { content: true },
    });
    if (!job) throw new NotFoundError('Publish job');
    return job;
  },

  async cancelJob(id: string, candidateId: string) {
    const job = await prisma.publishJob.findFirst({ where: { id, candidateId } });
    if (!job) throw new NotFoundError('Publish job');
    if (!['SCHEDULED', 'DRAFT'].includes(job.status)) {
      throw new ValidationError('Only SCHEDULED or DRAFT jobs can be cancelled');
    }
    return prisma.publishJob.update({ where: { id }, data: { status: 'CANCELLED' } });
  },

  // ── Channel Config ────────────────────────────────────────────────────────────

  async listChannels(candidateId: string) {
    return prisma.channelConfig.findMany({
      where: { candidateId },
      orderBy: { connectedAt: 'desc' },
      select: {
        id: true,
        channel: true,
        accountId: true,
        accountName: true,
        accountUrl: true,
        isActive: true,
        expiresAt: true,
        connectedAt: true,
      },
    });
  },

  async connectChannel(
    candidateId: string,
    data: {
      channel: string;
      accessToken?: string;
      accountId?: string;
      accountName?: string;
      accountUrl?: string;
      metadata?: unknown;
    },
  ) {
    const { channel, accessToken, accountId, accountName, accountUrl, metadata } = data;
    const shared = {
      accessToken,
      accountId,
      accountName,
      accountUrl,
      metadata: (metadata as Prisma.InputJsonValue) ?? Prisma.JsonNull,
      isActive: true,
    };
    return prisma.channelConfig.upsert({
      where: { candidateId_channel: { candidateId, channel: channel as never } },
      update: { ...shared, updatedAt: new Date() },
      create: { candidateId, channel: channel as never, ...shared },
    });
  },

  async disconnectChannel(candidateId: string, channel: string) {
    const config = await prisma.channelConfig.findUnique({
      where: { candidateId_channel: { candidateId, channel: channel as never } },
    });
    if (!config) throw new NotFoundError('Channel config');
    return prisma.channelConfig.update({
      where: { candidateId_channel: { candidateId, channel: channel as never } },
      data: { isActive: false, accessToken: null, refreshToken: null },
    });
  },

  // ── Broadcast Lists ───────────────────────────────────────────────────────────

  async listBroadcastLists(candidateId: string) {
    return prisma.broadcastList.findMany({
      where: { candidateId },
      orderBy: { createdAt: 'desc' },
    });
  },

  async createBroadcastList(
    candidateId: string,
    data: { name: string; description?: string; filters?: Record<string, unknown> },
  ) {
    // Compute memberCount based on filters
    const memberCount = await prisma.voter.count({
      where: {
        candidateId,
        consentGiven: true,
        deletedAt: null,
      },
    });

    return prisma.broadcastList.create({
      data: {
        ...data,
        candidateId,
        filters: (data.filters ?? {}) as Prisma.InputJsonValue,
        memberCount,
      },
    });
  },

  async deleteBroadcastList(id: string, candidateId: string) {
    const list = await prisma.broadcastList.findFirst({ where: { id, candidateId } });
    if (!list) throw new NotFoundError('Broadcast list');
    await prisma.broadcastList.delete({ where: { id } });
  },
};
