import { prisma } from '../../config/database';
import { NotFoundError } from '../../utils/errors';
import { NotifType } from '@prisma/client';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';
import { socketService } from '../../services/socket.service';

export const NotificationService = {
  async create(candidateId: string, userId: string, data: {
    title: string;
    message: string;
    type: NotifType;
    link?: string;
  }) {
    const notification = await prisma.notification.create({
      data: {
        candidateId,
        userId,
        title: data.title,
        body: data.message,
        type: data.type,
        metadata: data.link ? { link: data.link } : undefined,
      },
    });

    // Emit real-time notification via WebSocket
    socketService.emitToUser(userId, 'notification:new', {
      id: notification.id,
      title: notification.title,
      message: notification.body,
      type: notification.type,
      link: (notification.metadata as any)?.link ?? null,
      createdAt: notification.createdAt,
    });

    return notification;
  },
  async list(candidateId: string, query: { page: number; limit: number; unreadOnly?: boolean }) {
    const { page, limit, unreadOnly } = query;
    const where = {
      candidateId,
      ...(unreadOnly && { isRead: false }),
    };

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

  async markRead(candidateId: string, ids: string[]) {
    await prisma.notification.updateMany({
      where: { id: { in: ids }, candidateId },
      data: { isRead: true, readAt: new Date() },
    });
  },

  async markAllRead(candidateId: string) {
    await prisma.notification.updateMany({
      where: { candidateId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  },

  async delete(id: string, candidateId: string) {
    const notif = await prisma.notification.findFirst({ where: { id, candidateId } });
    if (!notif) throw new NotFoundError('Notification');
    await prisma.notification.delete({ where: { id } });
  },

  async getPreferences(userId: string) {
    return prisma.notificationPreference.findUnique({ where: { userId } });
  },

  async updatePreferences(
    userId: string,
    data: {
      emailEnabled?: boolean;
      emailTypes?: string[];
      pushEnabled?: boolean;
      pushTypes?: string[];
      whatsappEnabled?: boolean;
      whatsappTypes?: string[];
    },
  ) {
    return prisma.notificationPreference.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  },

  async registerFcmToken(
    _candidateId: string,
    userId: string,
    data: { token: string; platform: string; deviceName?: string },
  ) {
    return prisma.fcmToken.upsert({
      where: { token: data.token },
      update: {
        userId,
        platform: data.platform,
        deviceName: data.deviceName,
        isActive: true,
        updatedAt: new Date(),
      },
      create: {
        userId,
        token: data.token,
        platform: data.platform,
        deviceName: data.deviceName,
        isActive: true,
      },
    });
  },

  async unreadCount(candidateId: string): Promise<number> {
    return prisma.notification.count({ where: { candidateId, isRead: false } });
  },
};
