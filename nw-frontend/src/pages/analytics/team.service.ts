import { prisma } from '../../config/database';
import { UserRole } from '@prisma/client';
import { NotFoundError, ConflictError, UnauthorizedError } from '../../utils/errors';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';
import { logger } from '../../utils/logger';
import bcrypt from 'bcryptjs';

export const TeamService = {
  /**
   * Lists all active team members for a given candidate.
   */
  async listTeamMembers(candidateId: string, query: { page: number; limit: number; search?: string }) {
    const { page, limit, search } = query;
    const where = {
      candidateId,
      isActive: true,
      ...(search && {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' as const } },
          { email: { contains: search, mode: 'insensitive' as const } },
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
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
          lastLoginAt: true,
        },
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  /**
   * Invites a new member to the candidate's team.
   * For simplicity, this creates a user with a placeholder password.
   * A real system would send an email with a password reset link.
   */
  async inviteMember(candidateId: string, inviterId: string, data: { fullName: string; email: string; role: UserRole }) {
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      throw new ConflictError('User with this email already exists.');
    }

    // Generate a temporary password (user will be prompted to set a new one)
    const tempPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const newUser = await prisma.user.create({
      data: {
        candidateId,
        fullName: data.fullName,
        email: data.email,
        role: data.role,
        // In a real app, this would be a temporary password or an invitation token
        // For now, we'll just set a placeholder and assume the user sets it up later.
        // This also means the user won't be able to log in until they reset their password.
        // A proper flow would involve an invitation token.
        passwordHash: hashedPassword,
        isActive: true,
      },
    });

    logger.info(`User ${newUser.email} invited to candidate ${candidateId} by ${inviterId}. Temp password: ${tempPassword}`);
    // TODO: Send actual invitation email with a link to set password

    return newUser;
  },

  /**
   * Updates a team member's role.
   */
  async updateMemberRole(memberId: string, candidateId: string, newRole: UserRole) {
    const member = await prisma.user.findFirst({ where: { id: memberId, candidateId } });
    if (!member) throw new NotFoundError('Team member');
    if (member.role === UserRole.SUPER_ADMIN) throw new UnauthorizedError('Cannot modify SUPER_ADMIN role');

    return prisma.user.update({
      where: { id: memberId },
      data: { role: newRole },
    });
  },

  /**
   * Deactivates (soft deletes) a team member.
   */
  async removeMember(memberId: string, candidateId: string) {
    const member = await prisma.user.findFirst({ where: { id: memberId, candidateId } });
    if (!member) throw new NotFoundError('Team member');
    if (member.role === UserRole.SUPER_ADMIN) throw new UnauthorizedError('Cannot remove SUPER_ADMIN');

    return prisma.user.update({
      where: { id: memberId },
      data: { isActive: false },
    });
  },
};