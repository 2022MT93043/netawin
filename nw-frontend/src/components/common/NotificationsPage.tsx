import React, { useState } from 'react';
import { 
  BellOff,
  Check,
  Trash2,
} from 'lucide-react';
import { formatDistanceToNowStrict } from 'date-fns';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui';
import { 
  useNotifications, 
  useUnreadNotificationCount, 
  useMarkNotificationRead, 
  useMarkAllNotificationsRead, 
  useDismissNotification 
} from '@/hooks';
import { cn } from '@/utils/cn';
import { NotificationIcon } from '@/components/common/NotificationCenter';

/**
 * NotificationsPage provides a full-screen history of all campaign notifications.
 */
export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState('all');
  const [page] = useState(1);

  const { data: notificationsData, isLoading } = useNotifications(page);
  const { data: unreadCountData } = useUnreadNotificationCount();
  const unreadCount = unreadCountData?.count ?? 0;

  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();
  const dismissMutation = useDismissNotification();

  const notifications = notificationsData?.items ?? [];

  const filteredNotifications = activeTab === 'unread' 
    ? notifications.filter(n => !n.read) 
    : notifications;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Notifications"
        subtitle="Stay updated with your campaign's latest activities and system alerts."
        actions={
          unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAllReadMutation.mutate()}
              loading={markAllReadMutation.isPending}
            >
              <Check size={16} className="mr-2" /> Mark All as Read
            </Button>
          )
        }
      />

      <Card className="bg-[#1E2A3A] border-white/5 overflow-hidden shadow-card">
        <Tabs value={activeTab} onChange={setActiveTab} variant="underline" className="px-6 pt-2">
          <TabList>
            <Tab value="all">
              All <Badge variant="secondary" className="ml-2 font-mono">{notifications.length}</Badge>
            </Tab>
            <Tab value="unread">
              Unread {unreadCount > 0 && <Badge variant="error" className="ml-2 font-mono">{unreadCount}</Badge>}
            </Tab>
          </TabList>

          <TabPanel value={activeTab} className="p-0">
            {isLoading ? (
              <div className="p-6 space-y-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="py-24 flex flex-col items-center justify-center text-center px-4">
                <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                  <BellOff size={32} className="text-surface-500" />
                </div>
                <h3 className="text-lg font-semibold text-white">No notifications found</h3>
                <p className="text-surface-400 max-w-xs mt-1">
                  {activeTab === 'unread' 
                    ? "You've read all your messages. Excellent job!" 
                    : "When your campaign generates alerts or tasks, they'll show up here."}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-white/5">
                {filteredNotifications.map((notification) => (
                  <li
                    key={notification.id}
                    className={cn(
                      "flex items-start gap-5 p-6 transition-all duration-200 border-l-4 group hover:bg-white/[0.02]",
                      notification.read 
                        ? "border-transparent opacity-80" 
                        : "border-primary-500 bg-primary-500/5"
                    )}
                  >
                    <div className="mt-1 shrink-0">
                      <NotificationIcon type={notification.type} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-base font-bold text-white leading-tight">
                          {notification.title}
                        </h4>
                        <span className="text-xs text-surface-500 whitespace-nowrap ml-4">
                          {formatDistanceToNowStrict(new Date(notification.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm text-surface-300 mb-4 leading-relaxed max-w-3xl">
                        {notification.message}
                      </p>
                      
                      <div className="flex items-center gap-4">
                        {!notification.read && (
                          <button
                            className="text-xs font-bold text-primary-400 hover:text-primary-300 uppercase tracking-wider"
                            onClick={() => markReadMutation.mutate(notification.id)}
                            disabled={markReadMutation.isPending && markReadMutation.variables === notification.id}
                          >
                            Mark as read
                          </button>
                        )}
                        <button
                          className="text-xs font-bold text-surface-500 hover:text-error-400 uppercase tracking-wider ml-auto opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5"
                          onClick={() => dismissMutation.mutate(notification.id)}
                          disabled={dismissMutation.isPending && dismissMutation.variables === notification.id}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </TabPanel>
        </Tabs>
      </Card>
    </div>
  );
}
