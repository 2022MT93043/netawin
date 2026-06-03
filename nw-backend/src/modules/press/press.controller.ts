import { Request, Response, NextFunction } from 'express';
import { PressService } from './press.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../utils/response';
import { z } from 'zod';

const PaginationSchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('10').transform(Number),
});

const CreateReleaseSchema = z.object({
  title: z.string().min(5),
  body: z.string().min(20),
  mediaUrls: z.array(z.string().url()).optional(),
});

const CreateClippingSchema = z.object({
  url: z.string().url(),
  headline: z.string().min(5),
  source: z.string().min(2),
  publicationDate: z.string().transform((val) => new Date(val)),
  sentiment: z.enum(['POSITIVE', 'NEUTRAL', 'NEGATIVE']),
  notes: z.string().optional(),
});

export const PressController = {
  async listReleases(req: Request, res: Response, next: NextFunction) {
    try {
      const query = PaginationSchema.parse(req.query);
      const result = await PressService.listReleases(req.tenantId!, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) { next(err); }
  },

  async createRelease(req: Request, res: Response, next: NextFunction) {
    try {
      const data = CreateReleaseSchema.parse(req.body);
      const result = await PressService.createRelease(req.tenantId!, data);
      sendCreated(res, result);
    } catch (err) { next(err); }
  },

  async getRelease(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await PressService.getRelease(req.params.id!, req.tenantId!);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async updateRelease(req: Request, res: Response, next: NextFunction) {
    try {
      const data = CreateReleaseSchema.partial().parse(req.body);
      const result = await PressService.updateRelease(req.params.id!, req.tenantId!, data);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async deleteRelease(req: Request, res: Response, next: NextFunction) {
    try {
      await PressService.deleteRelease(req.params.id!, req.tenantId!);
      sendNoContent(res);
    } catch (err) { next(err); }
  },

  async publishRelease(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await PressService.publishRelease(req.params.id!, req.tenantId!);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async listClippings(req: Request, res: Response, next: NextFunction) {
    try {
      const query = PaginationSchema.parse(req.query);
      const result = await PressService.listClippings(req.tenantId!, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) { next(err); }
  },

  async createClipping(req: Request, res: Response, next: NextFunction) {
    try {
      const data = CreateClippingSchema.parse(req.body);
      const result = await PressService.createClipping(req.tenantId!, data);
      sendCreated(res, result);
    } catch (err) { next(err); }
  },

  async deleteClipping(req: Request, res: Response, next: NextFunction) {
    try {
      await PressService.deleteClipping(req.params.id!, req.tenantId!);
      sendNoContent(res);
    } catch (err) { next(err); }
  },
};