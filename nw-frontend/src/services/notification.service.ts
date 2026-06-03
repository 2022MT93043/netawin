import { apiClient, extractData, type PagedResponse } from './api';
import type { NotificationType } from '@/types';

export interface ServerNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export const notificationService = {
  async list(page = 1, limit = 20): Promise<PagedResponse<ServerNotification>> {
    const res = await apiClient.get('/notifications', { params: { page, limit } });
    return extractData(res);
  },

  async getUnreadCount(): Promise<{ count: number }> {
    const res = await apiClient.get('/notifications/unread-count');
    return extractData(res);
  },

  async markRead(ids: string | string[]): Promise<void> {
    const idArray = Array.isArray(ids) ? ids : [ids];
    await apiClient.post('/notifications/read', { ids: idArray });
  },

  async markAllRead(): Promise<void> {
    await apiClient.post('/notifications/read-all');
  },

  async dismiss(id: string): Promise<void> {
    await apiClient.delete(`/notifications/${id}`);
  },
};
