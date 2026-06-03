import { Request, Response, NextFunction } from 'express';
import { CampaignService } from './campaign.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../utils/response';
import { z } from 'zod';
import { CampaignStatus, CalendarEventType } from '@prisma/client';

const PaginationSchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('10').transform(Number),
  search: z.string().optional(),
  status: z.nativeEnum(CampaignStatus).optional(),
});

const CreateCampaignSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  startDate: z.string().datetime().optional().transform((str) => str ? new Date(str) : undefined),
  endDate: z.string().datetime().optional().transform((str) => str ? new Date(str) : undefined),
});

const UpdateCampaignSchema = CreateCampaignSchema.partial().extend({
  status: z.nativeEnum(CampaignStatus).optional(),
  metadata: z.any().optional(), // Allow any JSON for metadata
  budget: z.number().min(0).optional().nullable(), // Allow updating budget
  spent: z.number().min(0).optional().nullable(), // Allow updating spent amount
});

const CalendarEventSchema = z.object({
  type: z.nativeEnum(CalendarEventType),
  title: z.string().min(3),
  description: z.string().optional(),
  date: z.string().datetime().transform((str) => new Date(str)),
  endDate: z.string().datetime().optional().transform((str) => str ? new Date(str) : undefined),
  venue: z.string().optional(),
  crowdEstimate: z.number().int().min(0).optional(),
  assignedUserIds: z.array(z.string().uuid()).optional(),
});

const ListCalendarEventsSchema = z.object({
  month: z.string().optional().transform((str) => str ? parseInt(str) : undefined),
  year: z.string().optional().transform((str) => str ? parseInt(str) : undefined),
});

const CampaignTaskSchema = z.object({
  type: z.string().default('OTHER'),
  title: z.string().min(3),
  description: z.string().optional(),
  boothNumber: z.string().optional(),
  status: z.string().default('PENDING'),
  dueDate: z.string().datetime().optional().transform((str) => str ? new Date(str) : undefined),
});

const ListCampaignTasksSchema = z.object({
  status: z.string().optional(),
});

export const CampaignController = {
  async listCampaigns(req: Request, res: Response, next: NextFunction) {
    try {
      const query = PaginationSchema.parse(req.query);
      const result = await CampaignService.listCampaigns(req.tenantId!, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) { next(err); }
  },

  async getCampaign(req: Request, res: Response, next: NextFunction) {
    try {
      const campaign = await CampaignService.getCampaign(req.params.id!, req.tenantId!);
      sendSuccess(res, campaign);
    } catch (err) { next(err); }
  },

  async createCampaign(req: Request, res: Response, next: NextFunction) {
    try {
      const data = CreateCampaignSchema.parse(req.body);
      const campaign = await CampaignService.createCampaign(req.tenantId!, data);
      sendCreated(res, campaign);
    } catch (err) { next(err); }
  },

  async updateCampaign(req: Request, res: Response, next: NextFunction) {
    try {
      const data = UpdateCampaignSchema.parse(req.body);
      const campaign = await CampaignService.updateCampaign(req.params.id!, req.tenantId!, data);
      sendSuccess(res, campaign);
    } catch (err) { next(err); }
  },

  async archiveCampaign(req: Request, res: Response, next: NextFunction) {
    try {
      await CampaignService.archiveCampaign(req.params.id!, req.tenantId!);
      sendNoContent(res);
    } catch (err) { next(err); }
  },

  // ── Calendar Events ─────────────────────────────────────────────────────────

  async listCalendarEvents(req: Request, res: Response, next: NextFunction) {
    try {
      const query = ListCalendarEventsSchema.parse(req.query);
      const events = await CampaignService.listCalendarEvents(req.tenantId!, req.params.campaignId!, query);
      sendSuccess(res, events);
    } catch (err) { next(err); }
  },

  async createCalendarEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const data = CalendarEventSchema.parse(req.body);
      const event = await CampaignService.createCalendarEvent(req.tenantId!, req.params.campaignId!, data);
      sendCreated(res, event);
    } catch (err) { next(err); }
  },

  async updateCalendarEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const data = CalendarEventSchema.partial().parse(req.body);
      const event = await CampaignService.updateCalendarEvent(req.params.eventId!, req.tenantId!, req.params.campaignId!, data);
      sendSuccess(res, event);
    } catch (err) { next(err); }
  },

  async deleteCalendarEvent(req: Request, res: Response, next: NextFunction) {
    try {
      await CampaignService.deleteCalendarEvent(req.params.eventId!, req.tenantId!, req.params.campaignId!);
      sendNoContent(res);
    } catch (err) { next(err); }
  },

  // ── Campaign Tasks ──────────────────────────────────────────────────────────

  async listCampaignTasks(req: Request, res: Response, next: NextFunction) {
    try {
      const query = ListCampaignTasksSchema.parse(req.query);
      const tasks = await CampaignService.listCampaignTasks(req.tenantId!, req.params.campaignId!, query);
      sendSuccess(res, tasks);
    } catch (err) { next(err); }
  },

  async createCampaignTask(req: Request, res: Response, next: NextFunction) {
    try {
      const data = CampaignTaskSchema.parse(req.body);
      const task = await CampaignService.createCampaignTask(req.tenantId!, req.params.campaignId!, data);
      sendCreated(res, task);
    } catch (err) { next(err); }
  },

  async updateCampaignTask(req: Request, res: Response, next: NextFunction) {
    try {
      const data = CampaignTaskSchema.partial().parse(req.body);
      const task = await CampaignService.updateCampaignTask(req.params.taskId!, req.tenantId!, req.params.campaignId!, data);
      sendSuccess(res, task);
    } catch (err) { next(err); }
  },

  async deleteCampaignTask(req: Request, res: Response, next: NextFunction) {
    try {
      await CampaignService.deleteCampaignTask(req.params.taskId!, req.tenantId!, req.params.campaignId!);
      sendNoContent(res);
    } catch (err) { next(err); }
  },
};