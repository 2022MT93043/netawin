import { prisma } from '../../config/database';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';
import { socketService } from '../../services/socket.service';
import { NotificationType } from '@prisma/client';

export const NotificationService = {
  /**
   * Fetches a paginated list of notifications for a specific user.
   */
  async listNotifications(userId: string, query: { page: number; limit: number }) {
    const { page, limit } = query;
    const where = { userId, deletedAt: null };

    const [total, items] = await Promise.all([
      prisma.notification.count({ where }),
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async getUnreadCount(userId: string) {
    const count = await prisma.notification.count({
      where: { userId, read: false, deletedAt: null },
    });
    return { count };
  },

  async markAsRead(userId: string, ids: string[]) {
    return prisma.notification.updateMany({
      where: { userId, id: { in: ids } },
      data: { read: true },
    });
  },

  async markAllRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  },

  async deleteNotification(userId: string, id: string) {
    return prisma.notification.update({
      where: { userId, id },
      data: { deletedAt: new Date() },
    });
  },

  /**
   * Internal helper to create notifications and emit them via Socket.io.
   */
  async createNotification(data: {
    userId: string;
    candidateId: string;
    type: NotificationType;
    title: string;
    body: string;
    metadata?: any;
  }) {
    const notification = await prisma.notification.create({
      data: {
        ...data,
        read: false,
      },
    });

    // Real-time delivery via existing socketService
    socketService.emitToUser(data.userId, 'notification:new', {
      id: notification.id,
      title: notification.title,
      body: notification.body,
      type: notification.type,
      createdAt: notification.createdAt,
    });

    return notification;
  },

  /**
   * Hard deletes notifications older than a specific number of days.
   * Used by background workers to keep the database size manageable.
   */
  async cleanupOldNotifications(days = 30) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    const result = await prisma.notification.deleteMany({
      where: { createdAt: { lt: cutoff } },
    });

    return result.count;
  },

  /**
   * Aggregates notification data for a daily summary digest.
   */
  async getDailyDigestData(userId: string) {
    const yesterday = new Date();
    yesterday.setHours(yesterday.getHours() - 24);

    const [unreadCount, recentNotifications] = await Promise.all([
      prisma.notification.count({
        where: { userId, read: false, createdAt: { gte: yesterday }, deletedAt: null },
      }),
      prisma.notification.findMany({
        where: { userId, createdAt: { gte: yesterday }, deletedAt: null },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    return { unreadCount, recentNotifications };
  },
};