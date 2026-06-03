import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { User, Users, CreditCard, Bell, Shield, Share2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import { Card } from '@/components/ui';

const settingsNavItems = [
  { to: '/dashboard/settings', labelKey: 'general', icon: User },
  { to: '/dashboard/settings/team', labelKey: 'team', icon: Users },
  { to: '/dashboard/settings/billing', labelKey: 'billing', icon: CreditCard },
  { to: '/dashboard/settings/notifications', labelKey: 'notifications', icon: Bell },
  { to: '/dashboard/settings/security', labelKey: 'security', icon: Shield },
  { to: '/dashboard/settings/social', labelKey: 'social', icon: Share2 },
];

/**
 * SettingsLayout provides a consistent layout for all settings sub-pages.
 * It includes a sidebar navigation for settings options.
 */
export function SettingsLayout() {
  const { t } = useTranslation();
  const location = useLocation();

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Settings Sidebar Navigation */}
      <aside className="w-full lg:w-64 flex-shrink-0">
        <Card className="p-2">
          <div className="mb-2 px-4 py-2">
            <h2 className="text-xs font-bold text-surface-500 uppercase tracking-widest">
              {t('settings.nav.title', 'Account Settings')}
            </h2>
          </div>
          <nav className="space-y-1 flex flex-col">
            {settingsNavItems.map((item) => {
              const isIndex = item.to === '/dashboard/settings';
              const isActive = isIndex 
                ? location.pathname === '/dashboard/settings' 
                : location.pathname.startsWith(item.to);

              return (
              <NavLink
                key={item.to}
                to={item.to}
                end={isIndex}
                className={() =>
                  cn(
                    'flex items-center gap-3 rounded-brand-lg px-4 py-2.5 text-sm font-medium transition-all duration-200 border',
                    isActive
                      ? 'bg-primary-500/10 text-primary-400 border-primary-500/20 shadow-sm'
                      : 'text-surface-400 hover:bg-white/5 hover:text-surface-200 border-transparent'
                  )
                }
              >
                <item.icon size={18} />
                {t(`settings.nav.${item.labelKey}`, item.labelKey.charAt(0).toUpperCase() + item.labelKey.slice(1))}
              </NavLink>
              );
            })}
          </nav>
        </Card>
      </aside>

      {/* Settings Content Area */}
      <div className="flex-1 min-w-0">
        <Outlet />
      </div>
    </div>
  );
}