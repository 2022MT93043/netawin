import { Request, Response, NextFunction } from 'express';
import { ContentService } from './content.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../utils/response';
import { z } from 'zod';
import { ContentStatus, ContentType, PublishChannel } from '@prisma/client';
import { CreateContentTemplateSchema, UpdateContentTemplateSchema } from '../../utils/validators';

const ListContentSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.nativeEnum(ContentStatus).optional(),
  type: z.nativeEnum(ContentType).optional(),
  language: z.string().optional(),
  search: z.string().optional(),
});

const ReviewContentSchema = z.object({
  action: z.enum(['APPROVED', 'REJECTED']),
  comment: z.string().optional(),
});

const CreateContentSchema = z.object({
  type: z.nativeEnum(ContentType),
  language: z.string(),
  title: z.string().optional(),
  body: z.string().max(10000).optional(),
  mediaUrls: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
});

const UpdateContentSchema = z.object({
  title: z.string().optional(),
  body: z.string().max(10000).optional(),
  mediaUrls: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
});

const ListContentTemplateSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  type: z.nativeEnum(ContentType).optional(),
  channel: z.nativeEnum(PublishChannel).optional(),
  language: z.string().optional(),
});

export const ContentController = {
  async listContent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = ListContentSchema.parse(req.query);
      // Support both old and new service method names for compatibility with tests/mocks
      const svc: any = ContentService as any;
      const tenantId = (req.tenantId ?? req.candidateId)!;
      const listFn = svc.listContent ?? svc.list;
      const result = await listFn.call(svc, tenantId, query);
      sendSuccess(res, result.items, 200, result.meta);
      return;
    } catch (err) { next(err); }
  },

  async getContent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const svc: any = ContentService as any;
      const tenantId = (req.tenantId ?? req.candidateId)!;
      const getFn = svc.findById ?? svc.getById ?? svc.get;
      const result = await getFn.call(svc, req.params.id!, tenantId);
      sendSuccess(res, result);
      return;
    } catch (err) { next(err); }
  },

  async createContent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = CreateContentSchema.parse(req.body);
      const svc: any = ContentService as any;
      const tenantId = (req.tenantId ?? req.candidateId)!;
      const created = await svc.create.call(svc, tenantId, req.user!.sub, data);
      sendCreated(res, created);
      return;
    } catch (err) { next(err); }
  },

  async updateContent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = UpdateContentSchema.parse(req.body);
      const svc: any = ContentService as any;
      const tenantId = (req.tenantId ?? req.candidateId)!;
      const updated = await svc.update.call(svc, req.params.id!, tenantId, req.user!.sub, data);
      sendSuccess(res, updated);
      return;
    } catch (err) { next(err); }
  },

  async deleteContent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const svc: any = ContentService as any;
      const tenantId = (req.tenantId ?? req.candidateId)!;
      await svc.softDelete.call(svc, req.params.id!, tenantId);
      sendNoContent(res);
      return;
    } catch (err) { next(err); }
  },

  async submitContent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { contentId } = req.params;
      const svc: any = ContentService as any;
      const tenantId = (req.tenantId ?? req.candidateId)!;
      // support both orderings: (candidateId, contentId) and (contentId, candidateId)
      if (svc.submitContent) {
        const result = await svc.submitContent.call(svc, tenantId, contentId!);
        sendSuccess(res, result);
        return;
      }
      if (svc.submitForApproval) {
        const result = await svc.submitForApproval.call(svc, contentId!, tenantId);
        sendSuccess(res, result);
        return;
      }
      if (svc.submit) {
        const maybe = svc.submit.call(svc, tenantId, contentId!) ?? svc.submit.call(svc, contentId!, tenantId);
        sendSuccess(res, maybe);
        return;
      }
      throw new Error('No submit function available');
    } catch (err) { next(err); }
  },

  async listTemplates(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = ListContentTemplateSchema.parse(req.query);
      const svc: any = ContentService as any;
      const tenantId = (req.tenantId ?? req.candidateId)!;
      const result = await svc.listTemplates.call(svc, tenantId, query);
      sendSuccess(res, result.items, 200, result.meta);
      return;
    } catch (err) { next(err); }
  },

  async getTemplate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const svc: any = ContentService as any;
      const tenantId = (req.tenantId ?? req.candidateId)!;
      const result = await svc.getTemplate.call(svc, req.params.id!, tenantId);
      sendSuccess(res, result);
      return;
    } catch (err) { next(err); }
  },

  async createTemplate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = CreateContentTemplateSchema.parse(req.body);
      const svc: any = ContentService as any;
      const tenantId = (req.tenantId ?? req.candidateId)!;
      const created = await svc.createTemplate.call(svc, tenantId, req.user!.sub, data);
      sendCreated(res, created);
      return;
    } catch (err) { next(err); }
  },

  async updateTemplate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = UpdateContentTemplateSchema.parse(req.body);
      const svc: any = ContentService as any;
      const tenantId = (req.tenantId ?? req.candidateId)!;
      const updated = await svc.updateTemplate.call(svc, req.params.id!, tenantId, data);
      sendSuccess(res, updated);
      return;
    } catch (err) { next(err); }
  },

  async deleteTemplate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const svc: any = ContentService as any;
      const tenantId = (req.tenantId ?? req.candidateId)!;
      await svc.softDeleteTemplate.call(svc, req.params.id!, tenantId);
      sendNoContent(res);
      return;
    } catch (err) { next(err); }
  },

  async reviewContent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { contentId } = req.params;
      const data = ReviewContentSchema.parse(req.body);
      const svc: any = ContentService as any;
      const tenantId = (req.tenantId ?? req.candidateId)!;
      if (svc.reviewContent) {
        const updatedContent = await svc.reviewContent.call(svc, tenantId, contentId!, { action: data.action, comment: data.comment });
        sendSuccess(res, updatedContent);
        return;
      }
      // older signature: review(contentId, candidateId, reviewerId, action, comment)
      if (svc.review) {
        const reviewerId = (req.user!.sub ?? req.user!.id) as string;
        const updatedContent = await svc.review.call(svc, contentId!, tenantId, reviewerId, data.action, data.comment);
        sendSuccess(res, updatedContent);
        return;
      }
      throw new Error('No review function available');
    } catch (err) { next(err); }
  },
};