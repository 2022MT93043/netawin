import { Request, Response, NextFunction } from 'express';
import { AdminBillingService } from './admin-billing.service';
import { sendSuccess, sendNoContent } from '../../utils/response';
import { z } from 'zod';

const UpsertFeatureSchema = z.object({
  id: z.string().optional(),
  label: z.string().min(2),
  category: z.string().optional(),
  description: z.string().optional(),
  sortOrder: z.number().int().default(0),
  values: z.record(z.string(), z.string()),
});

const ReorderFeaturesSchema = z.array(z.object({
  id: z.string(),
  sortOrder: z.number().int().min(0),
}));

export const AdminBillingController = {
  async listFeatures(_req: Request, res: Response, next: NextFunction) {
    try {
      const features = await AdminBillingService.listAllFeatures();
      sendSuccess(res, features);
    } catch (err) { next(err); }
  },

  async upsertFeature(req: Request, res: Response, next: NextFunction) {
    try {
      const data = UpsertFeatureSchema.parse(req.body);
      const feature = await AdminBillingService.upsertFeature(
        data,
        req.user!.id,
        req.user!.candidateId,
      );
      sendSuccess(res, feature);
    } catch (err) { next(err); }
  },

  async deleteFeature(req: Request, res: Response, next: NextFunction) {
    try {
      await AdminBillingService.deleteFeature(
        req.params.id!,
        req.user!.id,
        req.user!.candidateId,
      );
      sendNoContent(res);
    } catch (err) { next(err); }
  },

  async reorderFeatures(req: Request, res: Response, next: NextFunction) {
    try {
      const featureOrders = ReorderFeaturesSchema.parse(req.body);
      const updatedFeatures = await AdminBillingService.reorderFeatures(
        featureOrders,
        req.user!.id,
        req.user!.candidateId,
      );
      sendSuccess(res, updatedFeatures);
    } catch (err) { next(err); }
  },
};