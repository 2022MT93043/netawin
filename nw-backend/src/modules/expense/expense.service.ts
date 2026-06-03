import { EciCategory, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { getReportsQueue } from '../../workers/queues';
import { NotFoundError, ForbiddenError } from '../../utils/errors';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';

// ECI caps per election type (INR)
const ECI_CAPS: Record<string, number> = {
  LOK_SABHA: 9_500_000,
  VIDHAN_SABHA: 4_000_000,
  RAJYA_SABHA: 4_000_000,
  MLC: 2_000_000,
  MUNICIPAL: 1_000_000,
  PANCHAYAT: 500_000,
};

export interface CreateExpenseDto {
  date: Date;
  category: EciCategory;
  vendor: string;
  amount: number;
  description?: string;
  eventId?: string;
  invoiceUrl?: string;
}

export interface UpdateExpenseDto {
  date?: Date;
  category?: EciCategory;
  vendor?: string;
  amount?: number;
  description?: string;
  eventId?: string;
  invoiceUrl?: string;
}

export interface ListExpensesQuery {
  page?: number;
  limit?: number;
  category?: EciCategory;
  dateFrom?: Date;
  dateTo?: Date;
}

export const ExpenseService = {
  async listExpenses(candidateId: string, query: ListExpensesQuery) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const offset = getPaginationOffset(page, limit);

    const where: Prisma.ExpenseLedgerWhereInput = {
      candidateId,
      ...(query.category && { category: query.category }),
      ...(query.dateFrom || query.dateTo
        ? {
            date: {
              ...(query.dateFrom && { gte: query.dateFrom }),
              ...(query.dateTo && { lte: query.dateTo }),
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.expenseLedger.findMany({
        where,
        skip: offset,
        take: limit,
        orderBy: { date: 'desc' },
        include: { createdBy: { select: { id: true, fullName: true } } },
      }),
      prisma.expenseLedger.count({ where }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async createExpense(candidateId: string, userId: string, dto: CreateExpenseDto) {
    return prisma.expenseLedger.create({
      data: {
        candidateId,
        createdByUserId: userId,
        category: dto.category,
        vendor: dto.vendor,
        amount: Math.round(dto.amount),
        date: dto.date,
        description: dto.description,
        eventId: dto.eventId,
        invoiceUrl: dto.invoiceUrl,
      },
    });
  },

  async updateExpense(id: string, candidateId: string, dto: UpdateExpenseDto) {
    const entry = await prisma.expenseLedger.findFirst({ where: { id, candidateId } });
    if (!entry) throw new NotFoundError('Expense entry not found');
    if (entry.locked) throw new ForbiddenError('Cannot modify a locked expense entry');

    return prisma.expenseLedger.update({
      where: { id },
      data: {
        ...(dto.date !== undefined && { date: dto.date }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.vendor !== undefined && { vendor: dto.vendor }),
        ...(dto.amount !== undefined && { amount: dto.amount }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.eventId !== undefined && { eventId: dto.eventId }),
        ...(dto.invoiceUrl !== undefined && { invoiceUrl: dto.invoiceUrl }),
      },
    });
  },

  async lockExpense(id: string, candidateId: string) {
    const ex = await prisma.expenseLedger.findFirst({ where: { id, candidateId } });
    if (!ex) throw new NotFoundError('Expense entry not found');
    if (ex.locked) return { id, locked: true };
    const updated = await prisma.expenseLedger.update({ where: { id }, data: { locked: true } });
    return { id: updated.id, locked: updated.locked };
  },

  async summary(candidateId: string) {
    const candidate = await prisma.candidate.findUnique({
      where: { id: candidateId },
      select: { electionType: true },
    });

    const byCategory = await prisma.expenseLedger.groupBy({
      by: ['category'],
      where: { candidateId },
      _sum: { amount: true },
    });

    const eciCap = ECI_CAPS[candidate?.electionType ?? 'VIDHAN_SABHA'] ?? 4_000_000;
    const totalSpent = byCategory.reduce((sum, c) => sum + (c._sum.amount ?? 0), 0);

    return {
      totalSpent,
      eciCap,
      utilizationPercent: eciCap > 0 ? Math.round((totalSpent / eciCap) * 100) : 0,
      byCategory: byCategory.map((c) => ({
        category: c.category,
        amount: c._sum.amount ?? 0,
        capPercent: eciCap > 0 ? Math.round(((c._sum.amount ?? 0) / eciCap) * 100) : 0,
      })),
    };
  },
  async generateForm26a(candidateId: string, requestedBy: string) {
    const queue = getReportsQueue();
    if (!queue) {
      return { jobId: null, message: 'Report queue not available; configure REDIS_URL to enable async reports' };
    }
    const job = await queue.add('generate-form26a', { candidateId, requestedBy, type: 'form26a' });
    return { jobId: job.id };
  },
};
