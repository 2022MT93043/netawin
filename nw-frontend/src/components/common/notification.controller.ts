import { Request, Response, NextFunction } from 'express';
import { NotificationService } from './notification.service';
import { sendSuccess, sendNoContent } from '../../utils/response';
import { z } from 'zod';

const ListNotificationsSchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('20').transform(Number),
});

const MarkReadSchema = z.object({
  ids: z.array(z.string()).min(1),
});

export const NotificationController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const query = ListNotificationsSchema.parse(req.query);
      // Use req.user.id populated by authenticate middleware
      const result = await NotificationService.listNotifications(req.user!.id, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) {
      next(err);
    }
  },

  async unreadCount(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await NotificationService.getUnreadCount(req.user!.id);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  },

  async markRead(req: Request, res: Response, next: NextFunction) {
    try {
      const { ids } = MarkReadSchema.parse(req.body);
      await NotificationService.markAsRead(req.user!.id, ids);
      sendSuccess(res, { success: true });
    } catch (err) {
      next(err);
    }
  },

  async markAllRead(req: Request, res: Response, next: NextFunction) {
    try {
      await NotificationService.markAllRead(req.user!.id);
      sendSuccess(res, { success: true });
    } catch (err) {
      next(err);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await NotificationService.deleteNotification(req.user!.id, req.params.id!);
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  },
};