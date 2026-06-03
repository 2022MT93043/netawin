import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AnalyticsService } from './analytics.service';
import { AnalyticsQuerySchema } from '../../utils/validators';
import { sendSuccess, sendCreated } from '../../utils/response';

export const AnalyticsController = {
  async overview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { from, to } = AnalyticsQuerySchema.parse(req.query);
      const data = await AnalyticsService.overview(req.tenantId!, from, to);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async contentPerformance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = AnalyticsQuerySchema.parse(req.query);
      const data = await AnalyticsService.contentPerformance(req.tenantId!, query);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async channelAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { from, to } = AnalyticsQuerySchema.parse(req.query);
      const data = await AnalyticsService.channelAnalytics(req.tenantId!, from, to);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async voterStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await AnalyticsService.voterStats(req.tenantId!);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async agentPerformance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { from, to } = AnalyticsQuerySchema.parse(req.query);
      const data = await AnalyticsService.agentPerformance(req.tenantId!, from, to);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async geoBreakdown(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await AnalyticsService.geoBreakdown(req.tenantId!);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async socialPerformance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const params = z
        .object({
          dateFrom: z.coerce.date(),
          dateTo: z.coerce.date(),
          channel: z.string().optional(),
        })
        .parse(req.query);
      const data = await AnalyticsService.socialPerformance(req.tenantId!, params);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async boothHeatmap(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await AnalyticsService.boothHeatmap(_req.tenantId!);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async opportunityTrend(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const params = z
        .object({
          geoNodeId: z.string().uuid(),
          months: z.coerce.number().int().min(1).max(60).default(12),
        })
        .parse(req.query);
      const data = await AnalyticsService.opportunityTrend(req.tenantId!, params);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async expenditure(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await AnalyticsService.expenditure(_req.tenantId!);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async campaignReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await AnalyticsService.queueCampaignReport(req.tenantId!, req.user!.sub);
      sendCreated(res, result);
    } catch (err) {
      next(err);
    }
  },
};
