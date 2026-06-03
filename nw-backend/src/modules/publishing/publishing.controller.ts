import type { Request, Response, NextFunction } from 'express';
import { PublishingService } from './publishing.service';
import {
  SchedulePublishSchema,
  ListPublishJobsSchema,
  ConnectChannelSchema,
  CreateBroadcastListSchema,
} from '../../utils/validators';
import { sendSuccess, sendCreated, sendNoContent } from '../../utils/response';

export const PublishingController = {
  async schedule(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = SchedulePublishSchema.parse(req.body);
      const jobs = await PublishingService.schedulePublish(req.tenantId!, data);
      sendCreated(res, jobs);
    } catch (err) {
      next(err);
    }
  },

  async listJobs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = ListPublishJobsSchema.parse(req.query);
      const result = await PublishingService.listJobs(req.tenantId!, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) {
      next(err);
    }
  },

  async getJob(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const job = await PublishingService.getJob(req.params.id!, req.tenantId!);
      sendSuccess(res, job);
    } catch (err) {
      next(err);
    }
  },

  async cancelJob(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const job = await PublishingService.cancelJob(req.params.id!, req.tenantId!);
      sendSuccess(res, job);
    } catch (err) {
      next(err);
    }
  },

  async listChannels(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const channels = await PublishingService.listChannels(req.tenantId!);
      sendSuccess(res, channels);
    } catch (err) {
      next(err);
    }
  },

  async connectChannel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = ConnectChannelSchema.parse(req.body);
      const config = await PublishingService.connectChannel(req.tenantId!, data);
      sendCreated(res, config);
    } catch (err) {
      next(err);
    }
  },

  async disconnectChannel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await PublishingService.disconnectChannel(req.tenantId!, req.params.channel!);
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  },

  async listBroadcastLists(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const lists = await PublishingService.listBroadcastLists(req.tenantId!);
      sendSuccess(res, lists);
    } catch (err) {
      next(err);
    }
  },

  async createBroadcastList(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = CreateBroadcastListSchema.parse(req.body);
      const list = await PublishingService.createBroadcastList(req.tenantId!, data);
      sendCreated(res, list);
    } catch (err) {
      next(err);
    }
  },

  async deleteBroadcastList(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await PublishingService.deleteBroadcastList(req.params.id!, req.tenantId!);
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  },
};
