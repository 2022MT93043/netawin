import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { NotificationType } from '@/types';

export interface InAppNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  link?: string;
}

interface NotificationState {
  notifications: InAppNotification[];
  unreadCount: number;

  addNotification: (n: Omit<InAppNotification, 'id' | 'read' | 'createdAt'>) => void;
  prependNotification: (n: InAppNotification) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  dismiss: (id: string) => void;
  dismissAll: () => void;
  setNotifications: (notifications: InAppNotification[]) => void;
}

function countUnread(list: InAppNotification[]): number {
  return list.filter((n) => !n.read).length;
}

export const useNotificationStore = create<NotificationState>()(
  devtools(
    (set) => ({
      notifications: [],
      unreadCount: 0,

      addNotification: (n) =>
        set(
          (s) => {
            const next: InAppNotification = {
              ...n,
              id: crypto.randomUUID(),
              read: false,
              createdAt: new Date().toISOString(),
            };
            const notifications = [next, ...s.notifications];
            return { notifications, unreadCount: countUnread(notifications) };
          },
          false,
          'notifications/add',
        ),

      prependNotification: (n) =>
        set(
          (s) => {
            const notifications = [n, ...s.notifications];
            return { notifications, unreadCount: countUnread(notifications) };
          },
          false,
          'notifications/prepend',
        ),

      markRead: (id) =>
        set(
          (s) => {
            const notifications = s.notifications.map((n) =>
              n.id === id ? { ...n, read: true } : n,
            );
            return { notifications, unreadCount: countUnread(notifications) };
          },
          false,
          'notifications/markRead',
        ),

      markAllRead: () =>
        set(
          (s) => ({
            notifications: s.notifications.map((n) => ({ ...n, read: true })),
            unreadCount: 0,
          }),
          false,
          'notifications/markAllRead',
        ),

      dismiss: (id) =>
        set(
          (s) => {
            const notifications = s.notifications.filter((n) => n.id !== id);
            return { notifications, unreadCount: countUnread(notifications) };
          },
          false,
          'notifications/dismiss',
        ),

      dismissAll: () =>
        set({ notifications: [], unreadCount: 0 }, false, 'notifications/dismissAll'),

      setNotifications: (notifications) =>
        set({ notifications, unreadCount: countUnread(notifications) }, false, 'notifications/set'),
    }),
    { name: 'NotificationStore', enabled: import.meta.env.DEV },
  ),
);
