import { Request, Response, NextFunction } from 'express';
import { PressService } from './press.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../utils/response';
import { z } from 'zod';
import { Sentiment } from '@prisma/client';

const ReleaseSchema = z.object({
  title: z.string().min(5),
  body: z.string().min(10),
  mediaUrls: z.array(z.string().url()).optional(),
});

const ClippingSchema = z.object({
  url: z.string().url(),
  headline: z.string().min(3),
  source: z.string().min(2),
  publicationDate: z.string().transform((v) => new Date(v)),
  sentiment: z.nativeEnum(Sentiment),
  notes: z.string().optional(),
});

const PaginationSchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('10').transform(Number),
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
      const data = ReleaseSchema.parse(req.body);
      const release = await PressService.createRelease(req.tenantId!, data);
      sendCreated(res, release);
    } catch (err) { next(err); }
  },

  async getRelease(req: Request, res: Response, next: NextFunction) {
    try {
      const release = await PressService.getRelease(req.params.id!, req.tenantId!);
      sendSuccess(res, release);
    } catch (err) { next(err); }
  },

  async updateRelease(req: Request, res: Response, next: NextFunction) {
    try {
      const data = ReleaseSchema.partial().parse(req.body);
      const release = await PressService.updateRelease(req.params.id!, req.tenantId!, data);
      sendSuccess(res, release);
    } catch (err) { next(err); }
  },

  async publishRelease(req: Request, res: Response, next: NextFunction) {
    try {
      const release = await PressService.publishRelease(req.params.id!, req.tenantId!);
      sendSuccess(res, release);
    } catch (err) { next(err); }
  },

  async deleteRelease(req: Request, res: Response, next: NextFunction) {
    try {
      await PressService.deleteRelease(req.params.id!, req.tenantId!);
      sendNoContent(res);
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
      const data = ClippingSchema.parse(req.body);
      const clipping = await PressService.createClipping(req.tenantId!, {
        ...data,
        sentiment: data.sentiment as Sentiment,
      });
      sendCreated(res, clipping);
    } catch (err) { next(err); }
  },

  async deleteClipping(req: Request, res: Response, next: NextFunction) {
    try {
      await PressService.deleteClipping(req.params.id!, req.tenantId!);
      sendNoContent(res);
    } catch (err) { next(err); }
  },
};