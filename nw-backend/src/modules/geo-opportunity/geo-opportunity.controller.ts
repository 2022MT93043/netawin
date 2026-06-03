import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { GeoOpportunityService } from './geo-opportunity.service';
import { CreateGeoNodeSchema, PaginationSchema } from '../../utils/validators';
import { sendSuccess, sendCreated, sendNoContent } from '../../utils/response';

const AreaWatchSchema = z.object({
  geoNodeIds: z.array(z.string().uuid()).min(1).max(50),
  priority: z.enum(['PRIMARY', 'SECONDARY', 'EXPLORE']).default('PRIMARY'),
});

const MilestoneSchema = z.object({
  title: z.string().min(1).max(200),
  dueDate: z.string().datetime(),
  ownerId: z.string().uuid().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'BLOCKED']).default('TODO'),
});

const KpiSchema = z.object({
  metric: z.string().min(1).max(100),
  targetValue: z.number(),
  unit: z.string().min(1).max(50),
});

const AreaPlanSchema = z.object({
  targetDate: z.coerce.date(),
  milestones: z.array(MilestoneSchema).min(1).max(50),
  kpis: z.array(KpiSchema).min(1).max(20),
  budgetEstimate: z.number().int().positive().optional(),
});

export const GeoOpportunityController = {
  // ── GeoNodes ─────────────────────────────────────────────────────────────────

  async listNodes(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parentId = req.query['parentId'] as string | undefined;
      const nodes = await GeoOpportunityService.listNodes(req.tenantId!, parentId);
      sendSuccess(res, nodes);
    } catch (err) {
      next(err);
    }
  },

  async getNode(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const node = await GeoOpportunityService.getNode(req.params.id!, req.tenantId!);
      sendSuccess(res, node);
    } catch (err) {
      next(err);
    }
  },

  async createNode(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = CreateGeoNodeSchema.parse(req.body);
      const node = await GeoOpportunityService.createNode(req.tenantId!, data);
      sendCreated(res, node);
    } catch (err) {
      next(err);
    }
  },

  async updateNode(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = CreateGeoNodeSchema.partial().parse(req.body);
      const node = await GeoOpportunityService.updateNode(
        req.params.id!,
        req.tenantId!,
        data as Record<string, unknown>,
      );
      sendSuccess(res, node);
    } catch (err) {
      next(err);
    }
  },

  async deleteNode(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await GeoOpportunityService.deleteNode(req.params.id!, req.tenantId!);
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  },

  // ── Opportunities ─────────────────────────────────────────────────────────────

  async listOpportunities(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const tier = req.query['tier'] as string | undefined;
      const data = await GeoOpportunityService.listOpportunities(req.tenantId!, tier);
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  },

  async recompute(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await GeoOpportunityService.recomputeOpportunities(req.tenantId!);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  },

  // ── AreaWatch ─────────────────────────────────────────────────────────────

  async listAreaWatches(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = PaginationSchema.parse(req.query);
      const result = await GeoOpportunityService.listAreaWatches(req.tenantId!, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) {
      next(err);
    }
  },

  async createAreaWatch(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = AreaWatchSchema.parse(req.body);
      const watch = await GeoOpportunityService.createAreaWatch(req.tenantId!, data);
      sendCreated(res, watch);
    } catch (err) {
      next(err);
    }
  },

  async updateAreaWatch(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = AreaWatchSchema.partial().parse(req.body);
      const watch = await GeoOpportunityService.updateAreaWatch(req.params.id!, req.tenantId!, data);
      sendSuccess(res, watch);
    } catch (err) {
      next(err);
    }
  },

  async deactivateAreaWatch(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await GeoOpportunityService.deactivateAreaWatch(req.params.id!, req.tenantId!);
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  },

  async getAreaBrief(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const brief = await GeoOpportunityService.getAreaBrief(req.params.id!, req.tenantId!);
      sendSuccess(res, brief);
    } catch (err) {
      next(err);
    }
  },

  // ── AreaPlan ──────────────────────────────────────────────────────────────

  async createAreaPlan(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = AreaPlanSchema.parse(req.body);
      const plan = await GeoOpportunityService.createAreaPlan(
        req.params.id!,
        req.tenantId!,
        data,
      );
      sendCreated(res, plan);
    } catch (err) {
      next(err);
    }
  },

  async updateAreaPlan(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = AreaPlanSchema.partial().parse(req.body);
      const plan = await GeoOpportunityService.updateAreaPlan(
        req.params.id!,
        req.params.planId!,
        req.tenantId!,
        data,
      );
      sendSuccess(res, plan);
    } catch (err) {
      next(err);
    }
  },

  // ── Heatmap ───────────────────────────────────────────────────────────────

  async getHeatmap(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { rootNodeId, level, actorId } = z
        .object({
          rootNodeId: z.string().uuid(),
          level: z.string().min(1),
          actorId: z.string().optional(),
        })
        .parse(req.query);
      const tiles = await GeoOpportunityService.getHeatmap({
        candidateId: req.tenantId!,
        rootNodeId,
        level,
        actorId,
      });
      sendSuccess(res, tiles);
    } catch (err) {
      next(err);
    }
  },

  // ── Recommendations ───────────────────────────────────────────────────────

  async getRecommendations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const recs = await GeoOpportunityService.getRecommendations(req.tenantId!);
      sendSuccess(res, recs);
    } catch (err) {
      next(err);
    }
  },

  async saveRecommendationFeedback(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { status } = z
        .object({ status: z.enum(['done', 'snoozed', 'not_applicable']) })
        .parse(req.body);
      const result = await GeoOpportunityService.saveRecommendationFeedback(
        req.tenantId!,
        req.params.id!,
        status,
      );
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  },

  async listRecommendationFeedbacks(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const feedback = await GeoOpportunityService.listRecommendationFeedbacks(
        req.tenantId!,
        req.params.id!,
      );
      sendSuccess(res, feedback);
    } catch (err) {
      next(err);
    }
  },

  // ── What-If Simulator ─────────────────────────────────────────────────────

  async whatIfSimulate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const body = z
        .object({
          geoNodeId: z.string().uuid(),
          hypotheticalInputs: z
            .object({
              agentCount: z.number().int().min(0).max(1000).optional(),
              contentReach: z.number().int().min(0).optional(),
              eventCount: z.number().int().min(0).max(100).optional(),
            })
            .default({}),
        })
        .parse(req.body);
      const result = await GeoOpportunityService.whatIfSimulate({
        candidateId: req.tenantId!,
        ...body,
      });
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  },

  // ── Ancestors + Children ──────────────────────────────────────────────────

  async getNodeAncestors(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ancestors = await GeoOpportunityService.getNodeAncestors(
        req.params.id!,
        req.tenantId!,
      );
      sendSuccess(res, ancestors);
    } catch (err) {
      next(err);
    }
  },

  async getNodeChildren(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = PaginationSchema.parse(req.query);
      const result = await GeoOpportunityService.getNodeChildren(
        req.params.id!,
        req.tenantId!,
        query,
      );
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) {
      next(err);
    }
  },
};
