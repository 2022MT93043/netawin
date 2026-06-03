import type { Request, Response, NextFunction } from 'express';
import { NotificationService } from './notification.service';
import {
  MarkNotificationsReadSchema,
  UpdateNotificationPreferenceSchema,
  RegisterFcmTokenSchema,
  PaginationSchema,
} from '../../utils/validators';
import { sendSuccess, sendNoContent } from '../../utils/response';

export const NotificationController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page, limit } = PaginationSchema.parse(req.query);
      const unreadOnly = req.query['unreadOnly'] === 'true';
      const result = await NotificationService.list(req.tenantId!, { page, limit, unreadOnly });
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) {
      next(err);
    }
  },

  async markRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { ids } = MarkNotificationsReadSchema.parse(req.body);
      await NotificationService.markRead(req.tenantId!, ids);
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  },

  async markAllRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await NotificationService.markAllRead(req.tenantId!);
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await NotificationService.delete(req.params.id!, req.tenantId!);
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  },

  async unreadCount(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const count = await NotificationService.unreadCount(req.tenantId!);
      sendSuccess(res, { count });
    } catch (err) {
      next(err);
    }
  },

  async getPreferences(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const prefs = await NotificationService.getPreferences(req.user!.sub);
      sendSuccess(res, prefs);
    } catch (err) {
      next(err);
    }
  },

  async updatePreferences(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = UpdateNotificationPreferenceSchema.parse(req.body);
      const prefs = await NotificationService.updatePreferences(req.user!.sub, data);
      sendSuccess(res, prefs);
    } catch (err) {
      next(err);
    }
  },

  async registerFcmToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = RegisterFcmTokenSchema.parse(req.body);
      const token = await NotificationService.registerFcmToken(req.tenantId!, req.user!.sub, data);
      sendSuccess(res, token);
    } catch (err) {
      next(err);
    }
  },
};
