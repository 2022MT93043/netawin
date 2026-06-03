import { Request, Response, NextFunction } from 'express';
import { TeamService } from './team.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../utils/response';
import { z } from 'zod';
import { UserRole } from '@prisma/client';

const ListTeamMembersSchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('10').transform(Number),
  search: z.string().optional(),
});

const InviteMemberSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  role: z.nativeEnum(UserRole).refine(role => role !== UserRole.SUPER_ADMIN, {
    message: "Cannot invite SUPER_ADMIN role"
  }),
});

const UpdateMemberRoleSchema = z.object({
  role: z.nativeEnum(UserRole).refine(role => role !== UserRole.SUPER_ADMIN, {
    message: "Cannot assign SUPER_ADMIN role"
  }),
});

export const TeamController = {
  async listTeamMembers(req: Request, res: Response, next: NextFunction) {
    try {
      const query = ListTeamMembersSchema.parse(req.query);
      const result = await TeamService.listTeamMembers(req.candidateId!, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) { next(err); }
  },

  async inviteMember(req: Request, res: Response, next: NextFunction) {
    try {
      const data = InviteMemberSchema.parse(req.body);
      const newUser = await TeamService.inviteMember(req.candidateId!, req.user!.id, data);
      sendCreated(res, newUser);
    } catch (err) { next(err); }
  },

  async updateMemberRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { memberId } = req.params;
      const { role } = UpdateMemberRoleSchema.parse(req.body);
      const updatedMember = await TeamService.updateMemberRole(memberId, req.candidateId!, role);
      sendSuccess(res, updatedMember);
    } catch (err) { next(err); }
  },

  async removeMember(req: Request, res: Response, next: NextFunction) {
    try {
      const { memberId } = req.params;
      await TeamService.removeMember(memberId, req.candidateId!);
      sendNoContent(res);
    } catch (err) { next(err); }
  },
};