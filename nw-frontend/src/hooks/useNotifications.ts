import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '@/services/notification.service';
import { useNotificationStore } from '@/store/notification.store';
import { keys } from '@/lib/queryKeys';
import { STALE } from '@/lib/queryClient';

export function useNotifications(page = 1) {
  const setNotifications = useNotificationStore((s) => s.setNotifications);

  return useQuery({
    queryKey: keys.notifications.list(page),
    queryFn: async () => {
      const result = await notificationService.list(page);
      // Sync first page into the in-app store so bell badge stays accurate
      if (page === 1) {
        setNotifications(
          result.items.map((n) => ({
            id: n.id,
            title: n.title,
            message: n.message,
            type: n.type,
            read: n.isRead,
            link: n.link,
            createdAt: n.createdAt,
          })),
        );
      }
      return result;
    },
    staleTime: STALE.SHORT,
  });
}

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: keys.notifications.unread(),
    queryFn: () => notificationService.getUnreadCount(),
    staleTime: STALE.SHORT,
    refetchInterval: 60_000, // poll every minute for badge freshness
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  const markRead = useNotificationStore((s) => s.markRead);

  return useMutation({
    mutationFn: (id: string) => notificationService.markRead([id]),
    onSuccess: (_result, id) => {
      markRead(id);
      qc.invalidateQueries({ queryKey: keys.notifications.unread() });
      qc.invalidateQueries({ queryKey: keys.notifications.all });
    },
    meta: { silentError: true },
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  const markAllRead = useNotificationStore((s) => s.markAllRead);

  return useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: () => {
      markAllRead();
      qc.invalidateQueries({ queryKey: keys.notifications.all });
      qc.invalidateQueries({ queryKey: keys.notifications.unread() });
    },
    meta: { silentError: true },
  });
}

export function useDismissNotification() {
  const qc = useQueryClient();
  const dismiss = useNotificationStore((s) => s.dismiss);

  return useMutation({
    mutationFn: (id: string) => notificationService.dismiss(id),
    onSuccess: (_result, id) => {
      dismiss(id);
      qc.invalidateQueries({ queryKey: keys.notifications.unread() });
      qc.invalidateQueries({ queryKey: keys.notifications.all });
    },
    meta: { silentError: true },
  });
}
