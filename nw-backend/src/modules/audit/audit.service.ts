import { prisma } from '../../config/database';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';

export const AuditService = {
  async list(
    candidateId: string,
    query: {
      page: number;
      limit: number;
      userId?: string;
      action?: string;
      resource?: string;
      from?: Date;
      to?: Date;
    },
  ) {
    const { page, limit, userId, action, resource, from, to } = query;
    const where = {
      candidateId,
      ...(userId && { userId }),
      ...(action && { action: { contains: action, mode: 'insensitive' as const } }),
      ...(resource && { resource }),
      ...(from || to ? { createdAt: { ...(from && { gte: from }), ...(to && { lte: to }) } } : {}),
    };

    const [total, items] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
        include: { user: { select: { id: true, fullName: true, role: true } } },
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },
};
