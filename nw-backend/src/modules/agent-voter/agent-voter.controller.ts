import type { Request, Response, NextFunction } from 'express';
import { AgentVoterService } from './agent-voter.service';
import {
  ListAgentsSchema, CreateAgentSchema, UpdateAgentSchema,
  ListAgentTasksSchema, CreateAgentTaskSchema, UpdateAgentTaskSchema,
  ListVotersSchema, CreateVoterSchema, UpdateVoterSchema,
  BulkUpdateVotersSchema, ExportVotersSchema,
  CreateSurveyResponseSchema, PaginationSchema,
} from '../../utils/validators';
import { sendSuccess, sendCreated, sendNoContent } from '../../utils/response';
import { z } from 'zod';

export const AgentVoterController = {
  // ── Agents ───────────────────────────────────────────────────────────────────

  async listAgents(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = ListAgentsSchema.parse(req.query);
      const result = await AgentVoterService.listAgents(req.tenantId!, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) { next(err); }
  },

  async getAgent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const agent = await AgentVoterService.getAgent(req.params.id!, req.tenantId!);
      sendSuccess(res, agent);
    } catch (err) { next(err); }
  },

  async createAgent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = CreateAgentSchema.parse(req.body);
      const agent = await AgentVoterService.createAgent(req.tenantId!, data);
      sendCreated(res, agent);
    } catch (err) { next(err); }
  },

  async updateAgent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = UpdateAgentSchema.parse(req.body);
      const agent = await AgentVoterService.updateAgent(req.params.id!, req.tenantId!, data);
      sendSuccess(res, agent);
    } catch (err) { next(err); }
  },

  async deactivateAgent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await AgentVoterService.deactivateAgent(req.params.id!, req.tenantId!);
      sendNoContent(res);
    } catch (err) { next(err); }
  },

  // ── Tasks ────────────────────────────────────────────────────────────────────

  async listTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = ListAgentTasksSchema.parse(req.query);
      const result = await AgentVoterService.listTasks(req.tenantId!, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) { next(err); }
  },

  async createTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = CreateAgentTaskSchema.parse(req.body);
      const task = await AgentVoterService.createTask(req.tenantId!, req.user!.sub, data);
      sendCreated(res, task);
    } catch (err) { next(err); }
  },

  async updateTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = UpdateAgentTaskSchema.parse(req.body);
      const task = await AgentVoterService.updateTask(req.params.id!, req.tenantId!, data);
      sendSuccess(res, task);
    } catch (err) { next(err); }
  },

  async updateTaskStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status } = z.object({ status: z.string() }).parse(req.body);
      const task = await AgentVoterService.updateTaskStatus(req.params.id!, req.tenantId!, status);
      sendSuccess(res, task);
    } catch (err) { next(err); }
  },

  // ── Voters ───────────────────────────────────────────────────────────────────

  async listVoters(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = ListVotersSchema.parse(req.query);
      const result = await AgentVoterService.listVoters(req.tenantId!, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) { next(err); }
  },

  async getVoter(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const voter = await AgentVoterService.getVoter(req.params.id!, req.tenantId!);
      sendSuccess(res, voter);
    } catch (err) { next(err); }
  },

  async createVoter(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = CreateVoterSchema.parse(req.body);
      const voter = await AgentVoterService.createVoter(req.tenantId!, data);
      sendCreated(res, voter);
    } catch (err) { next(err); }
  },

  async updateVoter(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = UpdateVoterSchema.parse(req.body);
      const voter = await AgentVoterService.updateVoter(req.params.id!, req.tenantId!, data as Record<string, unknown>);
      sendSuccess(res, voter);
    } catch (err) { next(err); }
  },

  async deleteVoter(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await AgentVoterService.softDeleteVoter(req.params.id!, req.tenantId!);
      sendNoContent(res);
    } catch (err) { next(err); }
  },

  async bulkDeleteVoters(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { ids } = z.object({ ids: z.array(z.string()).min(1).max(500) }).parse(req.body);
      const result = await AgentVoterService.bulkDeleteVoters(req.tenantId!, ids);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async bulkImport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        throw new Error('No file uploaded');
      }
      const result = await AgentVoterService.bulkImportVotersCsv(
        req.tenantId!,
        req.user!.sub,
        req.file.path,
      );
      sendCreated(res, result);
    } catch (err) {
      next(err);
    }
  },

  async getImportStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await AgentVoterService.getImportStatus(req.params.jobId!);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  },

  async bulkUpdate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { ids, update } = BulkUpdateVotersSchema.parse(req.body);
      const result = await AgentVoterService.bulkUpdateVoters(req.tenantId!, ids, update);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async exportVoters(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = ExportVotersSchema.parse(req.query);
      const csv = await AgentVoterService.exportVoters(req.tenantId!, query);

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="voters-${Date.now()}.csv"`);
      res.write('﻿'); // UTF-8 BOM
      res.send(csv);
    } catch (err) { next(err); }
  },

  // ── Surveys ───────────────────────────────────────────────────────────────────

  async recordSurvey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = CreateSurveyResponseSchema.parse(req.body);
      const response = await AgentVoterService.recordSurveyResponse(req.tenantId!, data);
      sendCreated(res, response);
    } catch (err) { next(err); }
  },

  async listSurveys(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page, limit } = PaginationSchema.parse(req.query);
      const { voterId, agentId } = req.query as Record<string, string>;
      const result = await AgentVoterService.listSurveyResponses(req.tenantId!, { page, limit, voterId, agentId });
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) { next(err); }
  },
};

// ── Booth / Election-Day Controllers ─────────────────────────────────────────

export const BoothController = {
  async listBooths(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await AgentVoterService.listBooths(req.tenantId!);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  },

  async agentCheckin(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = z
        .object({
          lat: z.number().min(-90).max(90),
          lng: z.number().min(-180).max(180),
          agentId: z.string().uuid(),
        })
        .parse(req.body);
      const result = await AgentVoterService.agentCheckin(req.params.id!, req.tenantId!, dto);
      sendCreated(res, result);
    } catch (err) { next(err); }
  },

  async reportTurnout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = z
        .object({
          hour: z.number().int().min(0).max(23),
          estimatedTurnout: z.number().min(0).max(100),
          reportedByAgentId: z.string().uuid(),
        })
        .parse(req.body);
      const result = await AgentVoterService.reportTurnout(req.params.id!, req.tenantId!, dto);
      sendCreated(res, result);
    } catch (err) { next(err); }
  },

  async scanVoter(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = z
        .object({ status: z.enum(['ARRIVED', 'VOTED', 'NOT_YET']) })
        .parse(req.body);
      const result = await AgentVoterService.scanVoter(
        req.params.id!,
        req.params.voterId!,
        req.tenantId!,
        dto,
      );
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async generateVoterSlips(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await AgentVoterService.generateVoterSlips(
        req.params.id!,
        req.tenantId!,
        req.user!.sub,
      );
      sendCreated(res, result);
    } catch (err) { next(err); }
  },

  async listLatestCheckins(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await AgentVoterService.listLatestCheckins(req.tenantId!);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  },
};
