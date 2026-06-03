// import Readable stream removed — service now returns CSV string
import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { NotFoundError, ConflictError, ValidationError } from '../../utils/errors';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';
import { getReportsQueue } from '../../workers/queues';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const exportQueue: any = null; // legacy stub — export queue not yet configured

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6_371_000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const AgentVoterService = {
  // ── Agents ───────────────────────────────────────────────────────────────────

  async listAgents(
    candidateId: string,
    query: {
      page: number;
      limit: number;
      level?: string;
      supervisorId?: string;
      isActive?: boolean;
    },
  ) {
    const { page, limit, level, supervisorId, isActive } = query;
    const where = {
      candidateId,
      ...(level && { level: level as never }),
      ...(supervisorId && { supervisorId }),
      ...(isActive !== undefined && { isActive }),
    };

    const [total, items] = await Promise.all([
      prisma.agent.count({ where }),
      prisma.agent.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
        include: {
          supervisor: { select: { id: true, name: true, level: true } },
          _count: { select: { subordinates: true, tasks: true, voters: true } },
        },
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async getAgent(id: string, candidateId: string) {
    const agent = await prisma.agent.findFirst({
      where: { id, candidateId },
      include: {
        supervisor: { select: { id: true, name: true, level: true } },
        subordinates: { select: { id: true, name: true, level: true, isActive: true } },
        tasks: { orderBy: { createdAt: 'desc' }, take: 10 },
        _count: { select: { voters: true, tasks: true } },
      },
    });
    if (!agent) throw new NotFoundError('Agent');
    return agent;
  },

  async createAgent(
    candidateId: string,
    data: {
      supervisorId?: string;
      userId?: string;
      name: string;
      phone: string;
      email?: string;
      level: string;
      zone?: string;
      boothNumbers: string[];
    },
  ) {
    const existing = await prisma.agent.findFirst({ where: { candidateId, phone: data.phone } });
    if (existing) throw new ConflictError('An agent with this phone number already exists');

    return prisma.agent.create({
      data: { ...data, candidateId, level: data.level as never },
    });
  },

  async updateAgent(
    id: string,
    candidateId: string,
    data: Partial<{
      supervisorId: string;
      name: string;
      phone: string;
      level: string;
      zone: string;
      boothNumbers: string[];
      isActive: boolean;
    }>,
  ) {
    const agent = await prisma.agent.findFirst({ where: { id, candidateId } });
    if (!agent) throw new NotFoundError('Agent');
    return prisma.agent.update({ where: { id }, data: { ...data, level: data.level as never } });
  },

  async deactivateAgent(id: string, candidateId: string) {
    const agent = await prisma.agent.findFirst({ where: { id, candidateId } });
    if (!agent) throw new NotFoundError('Agent');
    await prisma.agent.update({ where: { id }, data: { isActive: false } });
  },

  // ── Agent Tasks ───────────────────────────────────────────────────────────────

  async listTasks(
    candidateId: string,
    query: {
      page: number;
      limit: number;
      agentId?: string;
      campaignId?: string;
      status?: string;
      type?: string;
      overdue?: boolean;
    },
  ) {
    const { page, limit, agentId, campaignId, status, type, overdue } = query;
    const now = new Date();
    const where = {
      candidateId,
      ...(agentId && { agentId }),
      ...(campaignId && { campaignId }),
      ...(status && { status: status as never }),
      ...(type && { type: type as never }),
      ...(overdue && {
        dueDate: { lt: now },
        status: { notIn: ['COMPLETED', 'CANCELLED'] as never[] },
      }),
    };

    const [total, items] = await Promise.all([
      prisma.agentTask.count({ where }),
      prisma.agentTask.findMany({
        where,
        orderBy: [{ dueDate: 'asc' }, { createdAt: 'desc' }],
        skip: getPaginationOffset(page, limit),
        take: limit,
        include: { agent: { select: { id: true, name: true, level: true } } },
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async createTask(
    candidateId: string,
    assignedByUserId: string,
    data: {
      agentId: string;
      type: string;
      title: string;
      description?: string;
      boothNumber?: string;
      dueDate?: Date;
    },
  ) {
    const agent = await prisma.agent.findFirst({ where: { id: data.agentId, candidateId } });
    if (!agent) throw new NotFoundError('Agent');

    return prisma.agentTask.create({
      data: { ...data, candidateId, assignedByUserId, type: data.type as never, status: 'PENDING' },
    });
  },

  async updateTask(
    id: string,
    candidateId: string,
    data: {
      title?: string;
      description?: string;
      status?: string;
      completionNote?: string;
      geoLocation?: { lat: number; lng: number };
    },
  ) {
    const task = await prisma.agentTask.findFirst({ where: { id, candidateId } });
    if (!task) throw new NotFoundError('Task');

    const updateData: Record<string, unknown> = { ...data };
    if (data.status) updateData.status = data.status as never;
    if (data.status === 'COMPLETED') updateData.completedAt = new Date();

    return prisma.agentTask.update({ where: { id }, data: updateData });
  },

  async updateTaskStatus(id: string, candidateId: string, newStatus: string) {
    const task = await prisma.agentTask.findFirst({ where: { id, candidateId } });
    if (!task) throw new NotFoundError('Task');

    const updateData: Record<string, unknown> = { status: newStatus as never };
    if (newStatus === 'COMPLETED') {
      updateData.completedAt = new Date();
    } else if (task.status === 'COMPLETED' && newStatus !== 'COMPLETED') {
      updateData.completedAt = null; // Reset completion date if moving out of completed
    }

    return prisma.agentTask.update({ where: { id }, data: updateData });
  },

  // ── Voters ───────────────────────────────────────────────────────────────────

  async listVoters(
    candidateId: string,
    query: {
      page: number;
      limit: number;
      agentId?: string;
      boothNumber?: string;
      supportStatus?: string;
      consentGiven?: boolean;
      search?: string;
    },
  ) {
    const { page, limit, agentId, boothNumber, supportStatus, consentGiven, search } = query;
    const where = {
      candidateId,
      deletedAt: null,
      ...(agentId && { agentId }),
      ...(boothNumber && { boothNumber }),
      ...(supportStatus && { supportStatus: supportStatus as never }),
      ...(consentGiven !== undefined && { consentGiven }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { phone: { contains: search } },
          { epicId: { contains: search } },
          { address: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [total, items] = await Promise.all([
      prisma.voter.count({ where }),
      prisma.voter.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
        select: {
          id: true,
          name: true,
          phone: true,
          epicId: true,
          boothNumber: true,
          age: true,
          gender: true,
          supportStatus: true,
          consentGiven: true,
          tags: true,
          notes: true,
          createdAt: true,
          agent: { select: { id: true, name: true } },
        },
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async getVoter(id: string, candidateId: string) {
    const voter = await prisma.voter.findFirst({
      where: { id, candidateId, deletedAt: null },
      include: {
        agent: { select: { id: true, name: true } },
        surveyResponses: { orderBy: { recordedAt: 'desc' }, take: 5 },
        consentRecords: { orderBy: { recordedAt: 'desc' }, take: 5 },
      },
    });
    if (!voter) throw new NotFoundError('Voter');
    return voter;
  },

  async createVoter(
    candidateId: string,
    data: {
      agentId?: string;
      name: string;
      phone?: string;
      epicId?: string;
      boothNumber?: string;
      address?: string;
      age?: number;
      gender?: string;
      supportStatus: string;
      tags: string[];
      notes?: string;
    },
  ) {
    if (data.epicId) {
      const existing = await prisma.voter.findFirst({
        where: { candidateId, epicId: data.epicId, deletedAt: null },
      });
      if (existing) throw new ConflictError('A voter with this EPIC ID already exists');
    }

    return prisma.voter.create({
      data: {
        ...data,
        candidateId,
        supportStatus: data.supportStatus as never,
        gender: data.gender as never,
      },
    });
  },

  async updateVoter(id: string, candidateId: string, data: Record<string, unknown>) {
    const voter = await prisma.voter.findFirst({ where: { id, candidateId, deletedAt: null } });
    if (!voter) throw new NotFoundError('Voter');
    if (data.supportStatus) data.supportStatus = data.supportStatus as never;
    if (data.gender) data.gender = data.gender as never;
    return prisma.voter.update({ where: { id }, data });
  },

  async softDeleteVoter(id: string, candidateId: string) {
    const voter = await prisma.voter.findFirst({ where: { id, candidateId, deletedAt: null } });
    if (!voter) throw new NotFoundError('Voter');
    await prisma.voter.update({ where: { id }, data: { deletedAt: new Date() } });
  },

  async bulkDeleteVoters(candidateId: string, ids: string[]): Promise<{ deleted: number }> {
    if (ids.length === 0) return { deleted: 0 };
    if (ids.length > 500) throw new Error('Bulk delete limit is 500 records per request');

    const result = await prisma.voter.updateMany({
      where: { id: { in: ids }, candidateId, deletedAt: null },
      data: { deletedAt: new Date() },
    });

    return { deleted: result.count };
  },

  async bulkImportVoters(
    candidateId: string,
    voters: Array<{
      agentId?: string;
      name: string;
      phone?: string;
      epicId?: string;
      boothNumber?: string;
      address?: string;
      age?: number;
      gender?: string;
      supportStatus: string;
      tags: string[];
    }>,
  ) {
    let created = 0;
    let skipped = 0;
    const errors: Array<{ index: number; reason: string }> = [];

    for (let i = 0; i < voters.length; i++) {
      const v = voters[i]!;
      try {
        if (v.epicId) {
          const existing = await prisma.voter.findFirst({
            where: { candidateId, epicId: v.epicId, deletedAt: null },
          });
          if (existing) {
            skipped++;
            continue;
          }
        }
        await prisma.voter.create({
          data: {
            ...v,
            candidateId,
            supportStatus: v.supportStatus as never,
            gender: v.gender as never,
          },
        });
        created++;
      } catch (err) {
        errors.push({ index: i, reason: err instanceof Error ? err.message : 'Unknown error' });
      }
    }

    return { created, skipped, errors };
  },

  // ── Voter CSV Export ──────────────────────────────────────────────────────────

  async exportVoters(
    candidateId: string,
    query: { agentId?: string; boothNumber?: string; supportStatus?: string; search?: string },
  ): Promise<string> {
    const where = {
      candidateId,
      deletedAt: null,
      ...(query.agentId && { agentId: query.agentId }),
      ...(query.boothNumber && { boothNumber: query.boothNumber }),
      ...(query.supportStatus && { supportStatus: query.supportStatus as never }),
      ...(query.search && {
        OR: [
          { name: { contains: query.search, mode: 'insensitive' as const } },
          { phone: { contains: query.search } },
          { epicId: { contains: query.search } },
          { address: { contains: query.search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const esc = (s: string | number | null) => `"${(s ?? '').toString().replace(/"/g, '""')}"`;
    const header = 'ID,Name,Phone,EPIC ID,Booth,Age,Gender,Support Status,Consent,Address,Agent,Tags,Notes,Created At\n';
    const voters = await prisma.voter.findMany({ where, orderBy: { id: 'asc' }, select: {
      id: true, name: true, phone: true, epicId: true, boothNumber: true, age: true, gender: true,
      supportStatus: true, consentGiven: true, address: true, tags: true, notes: true, createdAt: true, agent: { select: { name: true } },
    } });
    const rows = voters.map((v) => [
      v.id,
      esc(v.name),
      esc(v.phone),
      esc(v.epicId),
      esc(v.boothNumber),
      v.age ?? '',
      v.gender ?? '',
      v.supportStatus,
      v.consentGiven ? 'Yes' : 'No',
      esc(v.address),
      esc(v.agent?.name ?? ''),
      esc((v.tags ?? []).join('; ')),
      esc(v.notes),
      v.createdAt.toISOString(),
    ].join(',')).join('\n');
    return header + (rows.length ? rows : '');
  },

  /**
   * Enqueues a background job for voter export.
   */
  async enqueueVoterExport(
    candidateId: string,
    userId: string,
    query: { agentId?: string; boothNumber?: string; supportStatus?: string; search?: string },
  ) {
    await exportQueue.add('voter-csv-export', {
      candidateId,
      userId,
      query,
    });
  },

  // ── Bulk Voter Update ─────────────────────────────────────────────────────────

  async bulkUpdateVoters(
    candidateId: string,
    ids: string[],
    update: { supportStatus?: string; agentId?: string | null },
  ): Promise<{ updated: number }> {
    if (ids.length === 0) return { updated: 0 };
    if (ids.length > 500) throw new Error('Bulk update limit is 500 records per request');

    const data: Record<string, unknown> = {};
    if (update.supportStatus !== undefined) data['supportStatus'] = update.supportStatus as never;
    if (update.agentId !== undefined) data['agentId'] = update.agentId;

    if (Object.keys(data).length === 0) return { updated: 0 };

    const result = await prisma.voter.updateMany({
      where: { id: { in: ids }, candidateId, deletedAt: null },
      data,
    });

    return { updated: result.count };
  },

  // ── Surveys ───────────────────────────────────────────────────────────────────

  async recordSurveyResponse(
    candidateId: string,
    data: {
      voterId: string;
      agentId?: string;
      answers: Record<string, unknown>;
      geoLat?: number;
      geoLng?: number;
      notes?: string;
    },
  ) {
    const voter = await prisma.voter.findFirst({
      where: { id: data.voterId, candidateId, deletedAt: null },
    });
    if (!voter) throw new NotFoundError('Voter');

    return prisma.voterSurveyResponse.create({
      data: { ...data, candidateId, answers: data.answers as Prisma.InputJsonValue },
    });
  },

  async listSurveyResponses(
    candidateId: string,
    query: { page: number; limit: number; voterId?: string; agentId?: string },
  ) {
    const { page, limit, voterId, agentId } = query;
    const where = {
      candidateId,
      ...(voterId && { voterId }),
      ...(agentId && { agentId }),
    };

    const [total, items] = await Promise.all([
      prisma.voterSurveyResponse.count({ where }),
      prisma.voterSurveyResponse.findMany({
        where,
        orderBy: { recordedAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
        include: {
          voter: { select: { id: true, name: true, boothNumber: true } },
          agent: { select: { id: true, name: true } },
        },
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  // ── Election-Day Booth Endpoints ─────────────────────────────────────────

  async listBooths(candidateId: string) {
    const booths = await prisma.geoNode.findMany({
      where: { candidateId, level: 'BOOTH' },
      select: {
        id: true, name: true, boothNumber: true, address: true, estimatedVoters: true,
        centroidLat: true, centroidLng: true,
      },
      orderBy: { boothNumber: 'asc' },
    });

    if (booths.length === 0) return [];

    const boothNumbers = booths.map((b) => b.boothNumber).filter(Boolean) as string[];

    type AgentBoothRow = { booth_number: string; agent_count: bigint };
    type TurnoutRow = { geoNodeId: string; estimatedTurnout: string; hour: number };

    const [agentRows, latestTurnouts] = await Promise.all([
      prisma.$queryRaw<AgentBoothRow[]>`
        SELECT UNNEST("boothNumbers") AS booth_number, COUNT(*)::bigint AS agent_count
        FROM agents
        WHERE "candidateId" = ${candidateId}::uuid AND "isActive" = true AND "deletedAt" IS NULL
          AND "boothNumbers" && ${boothNumbers}::text[]
        GROUP BY booth_number
      `,
      prisma.$queryRaw<TurnoutRow[]>`
        SELECT DISTINCT ON ("geoNodeId") "geoNodeId", "estimatedTurnout"::text, "hour"
        FROM booth_turnout_reports
        WHERE "candidateId" = ${candidateId}::uuid
          AND "geoNodeId" = ANY(${booths.map((b) => b.id)}::uuid[])
        ORDER BY "geoNodeId", "reportedAt" DESC
      `,
    ]);

    const agentMap = new Map<string, number>(
      agentRows.map((r: AgentBoothRow) => [r.booth_number, Number(r.agent_count)]),
    );
    const turnoutMap = new Map<string, TurnoutRow>(
      latestTurnouts.map((t: TurnoutRow) => [t.geoNodeId, t]),
    );

    return booths.map((booth) => {
      const t = turnoutMap.get(booth.id);
      return {
        boothId: booth.id,
        boothNumber: booth.boothNumber,
        name: booth.name,
        address: booth.address,
        estimatedVoters: booth.estimatedVoters,
        agentCount: agentMap.get(booth.boothNumber ?? '') ?? 0,
        currentTurnout: t ? parseFloat(t.estimatedTurnout) : null,
        lastReportedHour: t?.hour ?? null,
      };
    });
  },

  async agentCheckin(
    boothId: string,
    candidateId: string,
    dto: { lat: number; lng: number; agentId: string },
  ) {
    const [booth, agent] = await Promise.all([
      prisma.geoNode.findFirst({ where: { id: boothId, candidateId, level: 'BOOTH' } }),
      prisma.agent.findFirst({ where: { id: dto.agentId, candidateId, isActive: true } }),
    ]);
    if (!booth) throw new NotFoundError('Booth');
    if (!agent) throw new NotFoundError('Agent');

    // Validate distance if booth has centroid coordinates
    let distanceFromBooth: number | undefined;
    if (booth.centroidLat && booth.centroidLng) {
      const dist = haversineMeters(
        dto.lat, dto.lng,
        Number(booth.centroidLat), Number(booth.centroidLng),
      );
      if (dist > 200) {
        throw new ValidationError(
          `Agent is ${Math.round(dist)}m from booth — must be within 200m`,
        );
      }
      distanceFromBooth = dist;
    }

    return prisma.agentCheckin.create({
      data: {
        candidateId,
        agentId: dto.agentId,
        geoNodeId: boothId,
        lat: dto.lat,
        lng: dto.lng,
        ...(distanceFromBooth !== undefined && { distanceFromBooth }),
      },
    });
  },

  async reportTurnout(
    boothId: string,
    candidateId: string,
    dto: { hour: number; estimatedTurnout: number; reportedByAgentId: string },
  ) {
    const [booth, agent] = await Promise.all([
      prisma.geoNode.findFirst({ where: { id: boothId, candidateId } }),
      prisma.agent.findFirst({ where: { id: dto.reportedByAgentId, candidateId } }),
    ]);
    if (!booth) throw new NotFoundError('Booth');
    if (!agent) throw new NotFoundError('Agent');

    const report = await prisma.boothTurnoutReport.create({
      data: {
        candidateId,
        geoNodeId: boothId,
        hour: dto.hour,
        estimatedTurnout: dto.estimatedTurnout,
        reportedByAgentId: dto.reportedByAgentId,
      },
    });

    // Alert area coordinators if low turnout by hour 4 (≈11am)
    if (dto.estimatedTurnout < 15 && dto.hour >= 4) {
      const coordinators = await prisma.user.findMany({
        where: { candidateId, role: { in: ['CAMPAIGN_MANAGER', 'CANDIDATE'] as never[] }, isActive: true },
        select: { id: true },
      });

      if (coordinators.length > 0) {
        await prisma.notification.createMany({
          data: coordinators.map((u) => ({
            candidateId,
            userId: u.id,
            type: 'BOOTH_TURNOUT_ALERT' as never,
            title: 'Low Turnout Alert',
            body: `Booth ${booth.boothNumber ?? booth.name} has only ${dto.estimatedTurnout}% turnout at hour ${dto.hour}`,
            metadata: {
              boothId,
              boothNumber: booth.boothNumber,
              hour: dto.hour,
              estimatedTurnout: dto.estimatedTurnout,
            } as Prisma.JsonObject,
          })),
          skipDuplicates: true,
        });
      }
    }

    return report;
  },

  async scanVoter(
    boothId: string,
    voterId: string,
    candidateId: string,
    dto: { status: 'ARRIVED' | 'VOTED' | 'NOT_YET' },
  ) {
    const voter = await prisma.voter.findFirst({
      where: { id: voterId, candidateId, boothNumber: { not: null } },
    });
    if (!voter) throw new NotFoundError('Voter');

    const booth = await prisma.geoNode.findFirst({ where: { id: boothId, candidateId } });
    if (!booth) throw new NotFoundError('Booth');

    // Verify voter belongs to this booth
    if (voter.boothNumber && booth.boothNumber && voter.boothNumber !== booth.boothNumber) {
      throw new ValidationError('Voter is not registered at this booth');
    }

    const updated = await prisma.voter.update({
      where: { id: voterId },
      data: { electionDayStatus: dto.status },
      select: { id: true, name: true, epicId: true, boothNumber: true, electionDayStatus: true },
    });

    return updated;
  },

  async generateVoterSlips(boothId: string, candidateId: string, requestedBy: string) {
    const booth = await prisma.geoNode.findFirst({
      where: { id: boothId, candidateId, level: 'BOOTH' },
      select: { id: true, name: true, boothNumber: true },
    });
    if (!booth) throw new NotFoundError('Booth');

    const queue = getReportsQueue();
    if (!queue) {
      return { jobId: null, status: 'unavailable', message: 'Report queue not configured (REDIS_URL missing)' };
    }

    const job = await queue.add(
      'generate-voter-slips',
      { boothId, candidateId, requestedBy },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: { age: 86_400 },
        removeOnFail: { age: 7 * 86_400 },
      },
    );

    return { jobId: job.id, status: 'queued', boothNumber: booth.boothNumber };
  },

  /**
   * Fetches the latest check-in for every agent of the candidate.
   * Used for the real-time field tracking map.
   */
  async listLatestCheckins(candidateId: string) {
    // Get the latest check-in per agent using a raw query for efficiency (Postgres DISTINCT ON)
    const checkins = await prisma.$queryRaw<any[]>`
      SELECT DISTINCT ON (ac."agentId")
        ac.id, ac."agentId", ac."geoNodeId" as "boothId", 
        ac.lat::float, ac.lng::float, ac."checkedInAt", ac."distanceFromBooth"::float,
        a.name as "agentName", a.phone as "agentPhone",
        gn.name as "boothName", gn."boothNumber"
      FROM agent_checkins ac
      JOIN agents a ON a.id = ac."agentId"
      LEFT JOIN geo_nodes gn ON gn.id = ac."geoNodeId"
      WHERE ac."candidateId" = ${candidateId}::uuid
        AND ac."checkedInAt" > NOW() - INTERVAL '12 hours'
      ORDER BY ac."agentId", ac."checkedInAt" DESC
    `;

    return checkins.map(c => ({
      ...c,
      // Ensure numbers are returned correctly
      lat: Number(c.lat),
      lng: Number(c.lng)
    }));
  },

  // ── CSV Import with BullMQ ────────────────────────────────────────────────────

  async bulkImportVotersCsv(
    candidateId: string,
    userId: string,
    filePath: string,
  ) {
    const { getVoterImportQueue } = await import('../../workers/queues');
    const queue = getVoterImportQueue();
    
    if (!queue) {
      throw new Error('Voter import queue not available (REDIS_URL missing)');
    }

    const job = await queue.add(
      'import-voters',
      { candidateId, filePath, userId },
      {
        attempts: 1, // No retry for import jobs
        removeOnComplete: { age: 604_800 }, // Keep for 7 days
        removeOnFail: { age: 604_800 },
      },
    );

    return { jobId: job.id, status: 'queued' };
  },

  async getImportStatus(jobId: string) {
    const { getVoterImportQueue } = await import('../../workers/queues');
    const queue = getVoterImportQueue();
    
    if (!queue) {
      throw new Error('Voter import queue not available (REDIS_URL missing)');
    }

    const job = await queue.getJob(jobId);
    if (!job) {
      throw new NotFoundError('Import job');
    }

    const progress = job.progress;
    const state = await job.getState();
    const progressPayload = typeof progress === 'object' && progress !== null ? (progress as any) : {};

    return {
      jobId,
      status: state,
      processed: typeof progressPayload.processed === 'number' ? progressPayload.processed : 0,
      total: typeof progressPayload.total === 'number' ? progressPayload.total : (typeof progressPayload.processed === 'number' ? progressPayload.processed : 0),
      created: typeof progressPayload.created === 'number' ? progressPayload.created : 0,
      skipped: typeof progressPayload.skipped === 'number' ? progressPayload.skipped : 0,
      errors: Array.isArray(progressPayload.errors) ? progressPayload.errors : [],
      errorMessage: typeof progressPayload.errorMessage === 'string' ? progressPayload.errorMessage : job.failedReason ?? undefined,
    };
  },
};

