import type { Request, Response, NextFunction } from 'express';
import { TenancyService } from './tenancy.service';
import {
  UpdateCandidateSchema,
  CreateUserSchema,
  UpdateUserRoleSchema,
  UploadDocumentSchema,
} from '../../utils/validators';
import { sendSuccess, sendCreated, sendNoContent } from '../../utils/response';

export const TenancyController = {
  // ── Profile ───────────────────────────────────────────────────────────────────

  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await TenancyService.getProfile(req.tenantId!);
      sendSuccess(res, profile);
    } catch (err) {
      next(err);
    }
  },

  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = UpdateCandidateSchema.parse(req.body);
      const profile = await TenancyService.updateProfile(req.tenantId!, data);
      sendSuccess(res, profile);
    } catch (err) {
      next(err);
    }
  },

  // ── Team ─────────────────────────────────────────────────────────────────────

  async listTeam(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const team = await TenancyService.listTeam(req.tenantId!);
      sendSuccess(res, team);
    } catch (err) {
      next(err);
    }
  },

  async inviteMember(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = CreateUserSchema.parse(req.body);
      const result = await TenancyService.inviteTeamMember(req.tenantId!, req.user!.sub, data);
      sendCreated(res, { user: result.user, tempPassword: result.tempPassword });
    } catch (err) {
      next(err);
    }
  },

  async updateMemberRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { role } = UpdateUserRoleSchema.parse(req.body);
      const user = await TenancyService.updateTeamMemberRole(
        req.tenantId!,
        req.params.userId!,
        role,
      );
      sendSuccess(res, user);
    } catch (err) {
      next(err);
    }
  },

  async removeMember(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await TenancyService.removeTeamMember(req.tenantId!, req.params.userId!, req.user!.sub);
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  },

  // ── Documents ─────────────────────────────────────────────────────────────────

  async listDocuments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const docs = await TenancyService.listDocuments(req.tenantId!);
      sendSuccess(res, docs);
    } catch (err) {
      next(err);
    }
  },

  async createDocument(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = UploadDocumentSchema.parse(req.body);
      const url = (req.body.url as string) ?? '';
      const sizeBytes = (req.body.sizeBytes as number) ?? 0;
      const mimeType = (req.body.mimeType as string) ?? 'application/octet-stream';
      const doc = await TenancyService.createDocument(req.tenantId!, {
        ...data,
        url,
        sizeBytes,
        mimeType,
      });
      sendCreated(res, doc);
    } catch (err) {
      next(err);
    }
  },

  async deleteDocument(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await TenancyService.deleteDocument(req.params.id!, req.tenantId!);
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  },
};
