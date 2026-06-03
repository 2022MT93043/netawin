import { PrismaClient, CampaignStatus } from '@prisma/client';
const prisma = new PrismaClient();

export class CampaignService {
  /**
   * Lists campaigns with pagination and search
   */
  async listCampaigns(params: {
    page: number;
    limit: number;
    search?: string;
    candidateId: string;
  }) {
    const { page, limit, search, candidateId } = params;
    const skip = (page - 1) * limit;

    const where = {
      candidateId,
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' as const } },
              { description: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.campaign.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.campaign.count({ where }),
    ]);

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  async getCampaignById(id: string, candidateId: string) {
    return prisma.campaign.findFirst({
      where: { id, candidateId },
    });
  }

  async createCampaign(data: any, candidateId: string) {
    return prisma.campaign.create({
      data: {
        ...data,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        candidateId,
        status: CampaignStatus.ACTIVE, // Defaulting to ACTIVE for quick launch
      },
    });
  }

  async archiveCampaign(id: string, candidateId: string) {
    return prisma.campaign.updateMany({
      where: { id, candidateId },
      data: {
        status: CampaignStatus.ARCHIVED,
      },
    });
  }
}

export const campaignService = new CampaignService();
