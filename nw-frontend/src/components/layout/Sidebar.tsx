import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  Megaphone,
  FileText,
  CheckSquare,
  Send,
  UserCheck,
  BarChart3,
  CreditCard,
  Settings,
  ShieldAlert,
  Flag,
  X,
  Users,
  Map,
  Bot,
  IndianRupee,
  Newspaper,
  Shield,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import { useUiStore } from '@/store/ui.store';
import { useAuth } from '@/hooks/useAuth';
import { useCampaigns, useCampaignEvents } from '@/hooks/useCampaigns';

type NavItem = { to: string; label: string; Icon: React.ElementType; end?: boolean };

const navLink = (active: boolean) =>
  cn(
    'flex items-center gap-3 rounded-brand px-3 py-2.5 text-sm font-medium transition-colors',
    active
      ? 'bg-primary-700 text-white'
      : 'text-primary-200 hover:bg-primary-800 hover:text-white',
  );

const adminLink = (active: boolean) =>
  cn(
    'flex items-center gap-3 rounded-brand px-3 py-2.5 text-sm font-medium transition-colors',
    active ? 'bg-error/10 text-error' : 'text-surface-400 hover:bg-white/5 hover:text-white',
  );

function SectionLabel({ label }: { label: string }) {
  return (
    <p className="px-3 pt-5 pb-1 text-[10px] font-bold text-primary-500 uppercase tracking-widest">
      {label}
    </p>
  );
}

function NavItems({ items }: { items: NavItem[] }) {
  return (
    <>
      {items.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => navLink(isActive)}
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </>
  );
}

const adminItems: NavItem[] = [
  { to: '/dashboard/admin', label: 'Admin Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/dashboard/admin/candidates', label: 'Candidates', Icon: Users },
  { to: '/dashboard/admin/kyc', label: 'KYC Management', Icon: Shield },
  { to: '/dashboard/admin/moderation', label: 'Moderation Queue', Icon: Flag },
  { to: '/dashboard/admin/feature-flags', label: 'Feature Flags', Icon: ShieldAlert },
  { to: '/dashboard/admin/plan-features', label: 'Plan Features', Icon: Settings },
];

export function Sidebar() {
  const { t } = useTranslation();
  const { sidebarOpen, setSidebarOpen } = useUiStore();
  const { user } = useAuth();

  // Show Election Day nav only when polling is near (within 3 days)
  const { data: campaignsData } = useCampaigns({ limit: 1, status: 'ACTIVE' });
  const activeCampaign = campaignsData?.items?.[0];
  const month = new Date().getMonth() + 1;
  const year = new Date().getFullYear();
  const { data: events } = useCampaignEvents(activeCampaign?.id || '', month, year);
  const isNearPolling =
    events?.some((ev: any) => {
      if (ev.type !== 'POLLING_DAY' || !ev.date) return false;
      const d = new Date(ev.date);
      const diff = Math.floor((d.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return diff >= -3 && diff <= 3;
    }) ?? false;

  const isAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'OPS';
  const canApprove =
    user?.role === 'CAMPAIGN_MANAGER' ||
    user?.role === 'CANDIDATE' ||
    user?.role === 'SUPER_ADMIN';

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 flex w-64 flex-col',
          'bg-primary-900 dark:bg-surface-950',
          'transition-transform duration-200 ease-in-out',
          'lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-primary-800">
          <span className="text-xl font-bold text-white tracking-tight">
            Neta<span className="text-secondary-400">Win</span>
          </span>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-primary-300 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
          {/* Overview */}
          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) => navLink(isActive)}
          >
            <LayoutDashboard size={18} />
            {t('nav.dashboard')}
          </NavLink>

          {/* Campaign */}
          <SectionLabel label="Campaign" />
          <NavItems
            items={[
              { to: '/dashboard/campaigns', label: t('nav.campaigns'), Icon: Megaphone },
              { to: '/dashboard/expenses', label: 'Expenses', Icon: IndianRupee },
              { to: '/dashboard/press', label: 'Press Releases', Icon: Newspaper },
            ]}
          />

          {/* Content & AI */}
          <SectionLabel label="Content & AI" />
          <NavItems
            items={[
              { to: '/dashboard/content', label: t('nav.content'), Icon: FileText },
              { to: '/dashboard/publishing', label: t('nav.publishing'), Icon: Send },
              { to: '/dashboard/agents', label: t('nav.agents'), Icon: Bot },
            ]}
          />
          {canApprove && (
            <NavLink
              to="/dashboard/content/approvals"
              className={({ isActive }) => navLink(isActive)}
            >
              <CheckSquare size={18} />
              Approvals
            </NavLink>
          )}

          {/* Voters & Field */}
          <SectionLabel label="Voters & Field" />
          <NavItems
            items={[
              { to: '/dashboard/voters', label: t('nav.voters'), Icon: UserCheck },
            ]}
          />

          {/* Analytics & Geo */}
          <SectionLabel label="Analytics & Geo" />
          <NavItems
            items={[
              { to: '/dashboard/analytics', label: t('nav.analytics'), Icon: BarChart3 },
              { to: '/dashboard/geo', label: t('nav.geo'), Icon: Map },
              ...(isNearPolling
                ? [{ to: '/dashboard/election-day', label: t('nav.election_day'), Icon: TrendingUp }]
                : []),
            ]}
          />

          {/* Billing */}
          <SectionLabel label="Billing" />
          <NavItems
            items={[
              { to: '/dashboard/billing', label: t('nav.billing'), Icon: CreditCard },
            ]}
          />

          {/* Settings */}
          <SectionLabel label="Settings" />
          <NavItems
            items={[
              { to: '/dashboard/settings', label: t('nav.settings'), Icon: Settings },
            ]}
          />

          {/* Admin */}
          {isAdmin && (
            <>
              <div className="pt-4 mt-4 border-t border-white/5">
                <p className="px-3 pb-1 text-[10px] font-bold text-surface-500 uppercase tracking-widest">
                  Admin
                </p>
              </div>
              {adminItems.map(({ to, label, Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) => adminLink(isActive)}
                >
                  <Icon size={18} />
                  {label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-primary-800 text-xs text-primary-400 text-center">
          NetaWin v1.0
        </div>
      </aside>
    </>
  );
}
