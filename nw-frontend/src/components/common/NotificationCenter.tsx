import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle,
  XCircle,
  Info,
  AlertTriangle,
  Check,
  Clock,
  ClipboardList,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { formatDistanceToNowStrict } from 'date-fns';
import {
  useNotifications,
  useUnreadNotificationCount,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
  useDismissNotification,
} from '@/hooks';
import { useSocket } from '@/hooks/useSocket';
import { useNotificationStore } from '@/store/notification.store';
import { useQueryClient } from '@tanstack/react-query';
import { keys } from '@/lib/queryKeys';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardBody } from '@/components/ui';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/utils/cn';
import type { NotificationType } from '@/types';

interface NotificationIconProps {
  type: NotificationType;
}

export const NotificationIcon: React.FC<NotificationIconProps> = ({ type }) => {
  switch (type) {
    case 'PUBLISH_SUCCESS':
    case 'IMPORT_COMPLETE':
    case 'KYC_VERIFIED':
      return <CheckCircle size={18} className="text-green-500" />;
    case 'PUBLISH_FAILED':
    case 'IMPORT_FAILED':
    case 'KYC_REJECTED':
    case 'SYSTEM':
      return <XCircle size={18} className="text-red-500" />;
    case 'AI_CREDIT_LOW':
      return <AlertTriangle size={18} className="text-yellow-500" />;
    case 'SUBSCRIPTION_EXPIRING':
      return <Clock size={18} className="text-orange-500" />;
    case 'AGENT_TASK_OVERDUE':
      return <ClipboardList size={18} className="text-blue-500" />;
    case 'BOOTH_TURNOUT_ALERT':
      return <AlertCircle size={18} className="text-red-500" />;
    case 'VOTER_CONSENT_PENDING':
    default:
      return <Info size={18} className="text-blue-400" />;
  }
};

/**
 * NotificationCenter component displays recent notifications in a dropdown.
 * It shows an unread count badge and allows marking notifications as read.
 * Supports real-time updates via WebSocket.
 */
export function NotificationCenter() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data: unreadCountData } = useUnreadNotificationCount();
  const unreadCount = unreadCountData?.count ?? 0;

  const { data: notificationsData, isLoading } = useNotifications(1); // Fetch first page
  const notifications = notificationsData?.items ?? [];

  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();
  const dismissMutation = useDismissNotification();

  const prependNotification = useNotificationStore((s) => s.prependNotification);
  const socket = useSocket();
  const queryClient = useQueryClient();

  // WebSocket real-time notification listener
  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (notification: any) => {
      const newNotification = {
        id: notification.id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        isRead: false,
        link: notification.link,
        createdAt: notification.createdAt,
      };

      prependNotification({
        id: notification.id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        read: false,
        link: notification.link,
        createdAt: notification.createdAt,
      });

      queryClient.setQueryData(keys.notifications.unread(), (oldData: { count: number } | undefined) => ({
        count: (oldData?.count ?? 0) + 1,
      }));

      queryClient.setQueryData(keys.notifications.list(1), (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          items: [newNotification, ...oldData.items],
          meta: {
            ...oldData.meta,
            total: oldData.meta.total + 1,
          },
        };
      });
    };

    socket.on('notification:new', handleNewNotification);

    return () => {
      socket.off('notification:new', handleNewNotification);
    };
  }, [socket, prependNotification, queryClient]);

  const handleToggle = () => setIsOpen((prev) => !prev);

  const handleMarkAsRead = (id: string) => {
    markReadMutation.mutate(id);
  };

  const handleMarkAllAsRead = () => {
    markAllReadMutation.mutate();
  };

  const handleDelete = (id: string) => {
    dismissMutation.mutate(id);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownRef]);

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleToggle}
        aria-label="Notifications"
        className="relative"
      >
        <Bell size={20} className="text-surface-400" />
        {unreadCount > 0 && (
          <Badge
            variant="error"
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <Card className="absolute right-0 mt-2 w-80 bg-surface-900 border border-white/5 shadow-lg z-50 max-h-[500px] flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-white/5">
            <h3 className="text-lg font-semibold text-white">Notifications</h3>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleMarkAllAsRead}
                loading={markAllReadMutation.isPending}
                className="text-primary-400 hover:text-primary-300"
              >
                <Check size={16} className="mr-1" /> Mark All Read
              </Button>
            )}
          </div>
          <CardBody className="p-0 overflow-y-auto flex-1">
            {isLoading ? (
              <div className="p-4 space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-4 text-center text-surface-400 text-sm">
                No new notifications.
              </div>
            ) : (
              <ul className="divide-y divide-white/10">
                {notifications.map((notification) => (
                  <li
                    key={notification.id}
                    onClick={() => !notification.isRead && handleMarkAsRead(notification.id)}
                    className={cn(
                      'flex items-start gap-3 p-3 hover:bg-white/5 transition-all duration-200 border-l-2 cursor-pointer group',
                      notification.isRead
                        ? 'border-transparent bg-transparent'
                        : 'bg-primary-500/10 border-primary-500',
                    )}
                  >
                    <div className="flex-shrink-0 mt-0.5">
                      <NotificationIcon type={notification.type} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-white truncate">{notification.title}</p>
                        {!notification.isRead && (
                          <Badge variant="error" className="text-[10px] px-1.5 py-0 h-4 uppercase font-bold shrink-0">
                            New
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-surface-400 mt-1 line-clamp-2">{notification.message}</p>
                      <p className="text-xs text-surface-500 mt-1">
                        {formatDistanceToNowStrict(new Date(notification.createdAt), { addSuffix: true })}
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-2">
                        {!notification.isRead && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMarkAsRead(notification.id);
                            }}
                            loading={markReadMutation.isPending}
                            className="text-primary-400 hover:text-primary-300 h-auto p-0 text-xs"
                          >
                            Mark as Read
                          </Button>
                        )}
                        <button                            type="button"                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(notification.id);
                          }}
                          className="text-surface-500 hover:text-red-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                          aria-label="Delete notification"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
          <div className="p-3 border-t border-white/5 text-center">
            <Button
              variant="ghost"
              size="sm"
              className="text-primary-400 hover:text-primary-300 w-full text-xs"
              onClick={() => {
                navigate('/dashboard/notifications');
                setIsOpen(false);
              }}
            >
              View All Notifications
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}