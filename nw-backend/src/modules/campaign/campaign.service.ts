import { prisma } from '../../config/database';
import { NotFoundError } from '../../utils/errors';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';
import { CampaignStatus, CalendarEventType } from '@prisma/client';

export const CampaignService = {
  // ── Campaign Management ─────────────────────────────────────────────────────

  async listCampaigns(candidateId: string, query: { page: number; limit: number; search?: string; status?: CampaignStatus }) {
    const { page, limit, search, status } = query;
    const where = {
      candidateId,
      deletedAt: null,
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
      ...(status && { status }),
    };

    const [total, items] = await Promise.all([
      prisma.campaign.count({ where }),
      prisma.campaign.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async getCampaign(id: string, candidateId: string) {
    const campaign = await prisma.campaign.findFirst({
      where: { id, candidateId, deletedAt: null },
    });
    if (!campaign) throw new NotFoundError('Campaign');
    return campaign;
  },

  async createCampaign(candidateId: string, data: { title: string; description?: string; startDate?: Date; endDate?: Date }) {
    return prisma.campaign.create({
      data: { ...data, candidateId },
    });
  },

  async updateCampaign(id: string, candidateId: string, data: Partial<{ title: string; description: string; startDate: Date; endDate: Date; status: CampaignStatus; metadata: any }>) {
    const campaign = await this.getCampaign(id, candidateId);
    return prisma.campaign.update({
      where: { id: campaign.id },
      data,
    });
  },

  async archiveCampaign(id: string, candidateId: string) {
    const campaign = await this.getCampaign(id, candidateId);
    return prisma.campaign.update({
      where: { id: campaign.id },
      data: { deletedAt: new Date(), status: CampaignStatus.ARCHIVED },
    });
  },

  // ── Calendar Events ─────────────────────────────────────────────────────────

  async listCalendarEvents(candidateId: string, campaignId: string, query: { month?: number; year?: number }) {
    const where: any = { candidateId, campaignId };
    if (query.year && query.month) {
      const startDate = new Date(query.year, query.month - 1, 1);
      const endDate = new Date(query.year, query.month, 0); // Last day of the month
      where.date = { gte: startDate, lte: endDate };
    }
    return prisma.calendarEvent.findMany({
      where,
      orderBy: { date: 'asc' },
    });
  },

  async createCalendarEvent(candidateId: string, campaignId: string, data: { type: CalendarEventType; title: string; description?: string; date: Date; endDate?: Date; venue?: string; crowdEstimate?: number; assignedUserIds?: string[] }) {
    return prisma.calendarEvent.create({
      data: { ...data, candidateId, campaignId },
    });
  },

  async updateCalendarEvent(id: string, candidateId: string, campaignId: string, data: Partial<{ type: CalendarEventType; title: string; description: string; date: Date; endDate: Date; venue: string; crowdEstimate: number; assignedUserIds: string[] }>) {
    const event = await prisma.calendarEvent.findFirst({ where: { id, candidateId, campaignId } });
    if (!event) throw new NotFoundError('Calendar Event');
    return prisma.calendarEvent.update({ where: { id }, data });
  },

  async deleteCalendarEvent(id: string, candidateId: string, campaignId: string) {
    const event = await prisma.calendarEvent.findFirst({ where: { id, candidateId, campaignId } });
    if (!event) throw new NotFoundError('Calendar Event');
    await prisma.calendarEvent.delete({ where: { id } });
  },

  // ── Campaign Tasks ──────────────────────────────────────────────────────────

  async listCampaignTasks(candidateId: string, campaignId: string, query: { status?: string }) {
    const where: any = { candidateId, campaignId };
    if (query.status) {
      where.status = query.status;
    }
    return prisma.campaignTask.findMany({
      where,
      orderBy: [
        { status: 'asc' },
        { dueDate: 'asc' },
        { createdAt: 'desc' },
      ],
    });
  },

  async createCampaignTask(candidateId: string, campaignId: string, data: { type: string; title: string; description?: string; boothNumber?: string; status?: string; dueDate?: Date }) {
    return prisma.campaignTask.create({
      // Cast to any to satisfy Prisma enum typing (controllers may pass string values)
      data: { ...(data as any), candidateId, campaignId } as any,
    });
  },

  async updateCampaignTask(id: string, candidateId: string, campaignId: string, data: Partial<{ type: string; title: string; description: string; boothNumber: string; status: string; dueDate: Date }>) {
    const task = await prisma.campaignTask.findFirst({ where: { id, candidateId, campaignId } });
    if (!task) throw new NotFoundError('Campaign Task');
    return prisma.campaignTask.update({ where: { id }, data: data as any });
  },

  async deleteCampaignTask(id: string, candidateId: string, campaignId: string) {
    const task = await prisma.campaignTask.findFirst({ where: { id, candidateId, campaignId } });
    if (!task) throw new NotFoundError('Campaign Task');
    await prisma.campaignTask.delete({ where: { id } });
  },
};