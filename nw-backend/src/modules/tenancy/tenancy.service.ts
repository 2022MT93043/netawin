import { prisma } from '../../config/database';
import { supabaseAdmin } from '../../config/supabase';
import { NotFoundError, ConflictError, AuthorizationError } from '../../utils/errors';

export const TenancyService = {
  // ── Candidate Profile ─────────────────────────────────────────────────────────

  async getProfile(candidateId: string) {
    const candidate = await prisma.candidate.findUnique({
      where: { id: candidateId },
      include: {
        party: { select: { id: true, name: true, logoUrl: true } },
        documents: { where: { isPublic: true }, orderBy: { uploadedAt: 'desc' } },
      },
    });
    if (!candidate) throw new NotFoundError('Candidate');
    return candidate;
  },

  async updateProfile(
    candidateId: string,
    data: Partial<{
      name: string;
      photoUrl: string;
      bio: string;
      manifesto: string;
      primaryColor: string;
      secondaryColor: string;
      websiteUrl: string;
      electionDate: Date;
    }>,
  ) {
    return prisma.candidate.update({ where: { id: candidateId }, data });
  },

  // ── Team Management ───────────────────────────────────────────────────────────

  async listTeam(candidateId: string) {
    return prisma.user.findMany({
      where: { candidateId, isActive: true },
      orderBy: { role: 'asc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        designation: true,
        avatarUrl: true,
        areaAssignment: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });
  },

  async inviteTeamMember(
    candidateId: string,
    _inviterId: string,
    data: { email: string; fullName: string; role: string; phone?: string; designation?: string },
  ) {
    const existing = await prisma.user.findFirst({ where: { email: data.email, candidateId } });
    if (existing) throw new ConflictError('A team member with this email already exists');

    const tempPassword = Math.random().toString(36).slice(-12) + 'A1!';

    const { data: supaUser, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: tempPassword,
      email_confirm: true,
    });
    if (error) throw new ConflictError(error.message);

    const user = await prisma.user.create({
      data: {
        id: supaUser.user.id,
        candidateId,
        email: data.email,
        fullName: data.fullName,
        role: data.role as never,
        phone: data.phone,
        designation: data.designation,
      },
    });

    return { user, tempPassword };
  },

  async updateTeamMemberRole(candidateId: string, userId: string, role: string) {
    const user = await prisma.user.findFirst({ where: { id: userId, candidateId } });
    if (!user) throw new NotFoundError('Team member');
    if (user.role === 'CANDIDATE')
      throw new AuthorizationError('Cannot change role of the primary candidate account');
    return prisma.user.update({ where: { id: userId }, data: { role: role as never } });
  },

  async removeTeamMember(candidateId: string, userId: string, requesterId: string) {
    if (userId === requesterId)
      throw new AuthorizationError('Cannot remove yourself from the team');
    const user = await prisma.user.findFirst({ where: { id: userId, candidateId } });
    if (!user) throw new NotFoundError('Team member');
    if (user.role === 'CANDIDATE')
      throw new AuthorizationError('Cannot remove the primary candidate account');

    await prisma.user.update({ where: { id: userId }, data: { isActive: false } });
    await supabaseAdmin.auth.admin.updateUserById(userId, { ban_duration: 'none' });
  },

  // ── Documents ─────────────────────────────────────────────────────────────────

  async listDocuments(candidateId: string) {
    return prisma.candidateDocument.findMany({
      where: { candidateId, deletedAt: null },
      orderBy: { uploadedAt: 'desc' },
    });
  },

  async createDocument(
    candidateId: string,
    data: {
      name: string;
      type: string;
      url: string;
      sizeBytes: number;
      mimeType: string;
      isPublic: boolean;
    },
  ) {
    return prisma.candidateDocument.create({
      data: { ...data, candidateId, type: data.type as never },
    });
  },

  async deleteDocument(id: string, candidateId: string) {
    const doc = await prisma.candidateDocument.findFirst({
      where: { id, candidateId, deletedAt: null },
    });
    if (!doc) throw new NotFoundError('Document');
    await prisma.candidateDocument.update({ where: { id }, data: { deletedAt: new Date() } });
  },
};
