import { prisma } from '../../config/database';
import { KycStatus, Prisma } from '@prisma/client';
import { NotFoundError } from '../../utils/errors';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';
import { AuthService } from '../auth/auth.service';
import { sendKycDailyReport } from '../../services/email.service';

export const AdminKycService = {
  async listKycRequests(query: { page: number; limit: number; status?: KycStatus; search?: string }) {
    const { page, limit, status, search } = query;
    
    const where: Prisma.UserWhereInput = {
      role: 'CANDIDATE',
      ...(status && { kycStatus: status }),
      ...(search && {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [total, items] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
        include: {
          candidate: { select: { name: true, constituency: true, state: true } },
        },
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  /**
   * Retrieves KYC document metadata and images for a candidate.
   */
  async getKycDocuments(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { kycSessionId: true } });
    if (!user || !user.kycSessionId) throw new NotFoundError('KYC Session');
    return AuthService.getKycDocuments(user.kycSessionId);
  },

  async updateKycStatus(userId: string, status: KycStatus, reason: string, adminId: string, adminCandidateId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User');

    return prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: { kycStatus: status, kycRejectionReason: status === 'REJECTED' ? reason : null },
      });

      await tx.auditLog.create({
        data: {
          userId: adminId,
          candidateId: adminCandidateId,
          action: 'KYC_MANUAL_OVERRIDE',
          resource: 'USER',
          resourceId: userId,
          metadata: { oldStatus: user.kycStatus, newStatus: status, reason },
        },
      });

      return updatedUser;
    });
  },

  /**
   * Aggregates stats and sends a daily report to all Super Admins.
   */
  async processDailyKycReport() {
    const yesterday = new Date();
    yesterday.setHours(yesterday.getHours() - 24);

    const [stats, pendingCount, admins] = await Promise.all([
      prisma.user.groupBy({
        by: ['kycStatus'],
        where: {
          role: 'CANDIDATE',
          updatedAt: { gte: yesterday },
          kycStatus: { in: [KycStatus.APPROVED, KycStatus.REJECTED] }
        },
        _count: true
      }),
      prisma.user.count({
        where: { role: 'CANDIDATE', kycStatus: KycStatus.PENDING }
      }),
      prisma.user.findMany({
        where: { role: 'SUPER_ADMIN', isActive: true },
        select: { email: true }
      })
    ]);

    const summary = {
      approved: stats.find(s => s.kycStatus === KycStatus.APPROVED)?._count ?? 0,
      rejected: stats.find(s => s.kycStatus === KycStatus.REJECTED)?._count ?? 0,
      totalPending: pendingCount
    };

    const adminEmails = admins.map(a => a.email);
    if (adminEmails.length > 0) {
      await sendKycDailyReport(adminEmails, summary);
    }
  },
};