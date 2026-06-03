import { prisma } from '../../config/database';
import { ContentStatus, ContentType } from '@prisma/client';
import { NotFoundError } from '../../utils/errors';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';

export const ContentService = {
  async listContent(candidateId: string, query: { page: number; limit: number; status?: ContentStatus; search?: string; type?: ContentType; language?: string }) {
    const { page, limit, status, search, type, language } = query;
    const where: any = {
      candidateId,
      ...(status && { status }),
      ...(type && { type }),
      ...(language && { language }),
    };
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' as const } },
        { body: { contains: search, mode: 'insensitive' as const } },
      ];
    }

    const [total, items] = await Promise.all([
      prisma.content.count({ where }),
      prisma.content.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
        include: {
          createdBy: { select: { fullName: true, avatarUrl: true } },
        },
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async submitContent(candidateId: string, contentId: string) {
    const content = await prisma.content.findFirst({ where: { id: contentId, candidateId } });
    if (!content) throw new NotFoundError('Content');

    return prisma.content.update({
      where: { id: contentId },
      data: { status: ContentStatus.PENDING_APPROVAL },
    });
  },

  async reviewContent(candidateId: string, contentId: string, reviewerId: string, data: { action: 'APPROVE' | 'REJECT'; comment?: string }) {
    const content = await prisma.content.findFirst({ where: { id: contentId, candidateId } });
    if (!content) throw new NotFoundError('Content');

    const status = data.action === 'APPROVE' ? ContentStatus.APPROVED : ContentStatus.REJECTED;

    return prisma.$transaction(async (tx) => {
      // Create approval record
      await tx.contentApproval.create({
        data: {
          candidateId,
          contentId,
          reviewerId,
          action: data.action,
          comment: data.comment,
        },
      });

      // Update content status
      return tx.content.update({
        where: { id: contentId },
        data: { status },
      });
    });
  },
  // ---------- Compatibility wrappers (older method names used in tests)
  async list(candidateId: string, query: any) {
    return this.listContent(candidateId, query);
  },

  async findById(contentId: string, candidateId: string) {
    const content = await prisma.content.findFirst({ where: { id: contentId, candidateId } });
    if (!content) throw new NotFoundError('Content');
    return content;
  },

  async create(candidateId: string, userId: string, data: any) {
    const payload = {
      candidateId,
      createdByUserId: userId,
      title: data.title,
      body: data.body,
      type: data.type,
      language: data.language,
      mediaUrls: data.mediaUrls || [],
      tags: data.tags || [],
      approvalRequired: !!data.approvalRequired,
      status: 'DRAFT',
    } as any;

    return prisma.content.create({ data: payload });
  },

  async update(contentId: string, candidateId: string, _userId: string, data: any) {
    const content = await prisma.content.findFirst({ where: { id: contentId, candidateId } });
    if (!content) throw new NotFoundError('Content');

    if (content.status === ContentStatus.PENDING_APPROVAL || content.status === ContentStatus.APPROVED) {
      const { AuthorizationError } = await import('../../utils/errors');
      throw new AuthorizationError('Only DRAFT or REJECTED content can be edited');
    }

    const updateData: any = { ...data };
    if (content.status === ContentStatus.REJECTED) {
      updateData.status = ContentStatus.DRAFT;
    }

    return prisma.content.update({ where: { id: contentId }, data: updateData });
  },

  async softDelete(contentId: string, candidateId: string) {
    const content = await prisma.content.findFirst({ where: { id: contentId, candidateId } });
    if (!content) throw new NotFoundError('Content');
    if (content.status === ContentStatus.APPROVED) {
      const { AuthorizationError } = await import('../../utils/errors');
      throw new AuthorizationError('Approved content cannot be deleted');
    }
    return prisma.content.update({ where: { id: contentId }, data: { deletedAt: new Date(), status: 'ARCHIVED' } as any });
  },

  async submitForApproval(contentId: string, candidateId: string) {
    const content = await prisma.content.findFirst({ where: { id: contentId, candidateId } });
    if (!content) throw new NotFoundError('Content');
    if (content.status !== ContentStatus.DRAFT) {
      const { AuthorizationError } = await import('../../utils/errors');
      throw new AuthorizationError('Only DRAFT content can be submitted');
    }
    return prisma.content.update({ where: { id: contentId }, data: { status: ContentStatus.PENDING_APPROVAL, approvalRequired: true } as any });
  },

  async listTemplates(candidateId: string, query: { page: number; limit: number; type?: ContentType; channel?: string; language?: string }) {
    const { page, limit, type, channel, language } = query;
    const where: any = { candidateId };
    if (type) where.type = type;
    if (channel) where.channel = channel;
    if (language) where.language = language;

    const [total, items] = await Promise.all([
      prisma.contentTemplate.count({ where }),
      prisma.contentTemplate.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async createTemplate(candidateId: string, _userId: string, data: any) {
    const payload = {
      candidateId,
      name: data.name,
      type: data.type,
      channel: data.channel,
      body: data.body,
      language: data.language,
      variables: data.variables || {},
      isPlatform: false,
    } as any;

    return prisma.contentTemplate.create({ data: payload });
  },

  async getTemplate(templateId: string, candidateId: string) {
    const template = await prisma.contentTemplate.findFirst({ where: { id: templateId, candidateId } });
    if (!template) throw new NotFoundError('ContentTemplate');
    return template;
  },

  async updateTemplate(templateId: string, candidateId: string, data: any) {
    const existing = await prisma.contentTemplate.findFirst({ where: { id: templateId, candidateId } });
    if (!existing) throw new NotFoundError('ContentTemplate');
    const updateData: any = { ...data };
    if (data.variables === undefined) {
      delete updateData.variables;
    }
    return prisma.contentTemplate.update({ where: { id: templateId }, data: updateData });
  },

  async softDeleteTemplate(templateId: string, candidateId: string) {
    const existing = await prisma.contentTemplate.findFirst({ where: { id: templateId, candidateId } });
    if (!existing) throw new NotFoundError('ContentTemplate');
    return prisma.contentTemplate.update({ where: { id: templateId }, data: { candidateId: null } });
  },

  async review(contentId: string, candidateId: string, reviewerId: string, action: 'APPROVED' | 'REJECTED', comment?: string) {
    const content = await prisma.content.findFirst({ where: { id: contentId, candidateId } });
    if (!content) throw new NotFoundError('Content');
    if (content.status !== ContentStatus.PENDING_APPROVAL) {
      const { AuthorizationError } = await import('../../utils/errors');
      throw new AuthorizationError('Only PENDING_APPROVAL content can be reviewed');
    }
      const status = action === 'APPROVED' ? ContentStatus.APPROVED : ContentStatus.REJECTED;
      const approval = await prisma.contentApproval.create({ data: { candidateId, contentId, reviewerId, action, comment } });
      await prisma.content.update({ where: { id: contentId }, data: { status } });
      return approval as any;
  },
};