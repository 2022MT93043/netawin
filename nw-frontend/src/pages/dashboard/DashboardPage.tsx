import { Link } from 'react-router-dom';
import {
  Users,
  Megaphone,
  FileText,
  BarChart3,
  TrendingUp,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { useAnalyticsOverview } from '@/hooks/useAnalytics';
import { formatNumber } from '@/utils/format';
import { useAuthStore } from '@/store';

interface StatCardProps {
  icon: typeof Users;
  label: string;
  value: string | number;
  to?: string;
  iconBg: string;
}

function StatCard({ icon: Icon, label, value, to, iconBg }: StatCardProps) {
  const inner = (
    <CardBody className="flex items-center gap-4">
      <div
        className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-brand-lg ${iconBg}`}
      >
        <Icon size={22} className="text-white" />
      </div>
      <div className="flex-1">
        <p className="text-sm text-surface-500">{label}</p>
        <p className="text-2xl font-bold text-surface-800 dark:text-surface-100">{value}</p>
      </div>
      {to && (
        <ArrowRight
          size={16}
          className="text-surface-300 group-hover:text-primary-500 transition-colors"
        />
      )}
    </CardBody>
  );

  if (to) {
    return (
      <Link to={to} className="group">
        <Card hover>{inner}</Card>
      </Link>
    );
  }
  return <Card>{inner}</Card>;
}

const QUICK_ACTIONS = [
  { label: 'Create Content', to: '/content/create', icon: FileText, color: 'bg-primary-500' },
  { label: 'Add Voter', to: '/voters', icon: UserCheck, color: 'bg-secondary-500' },
  { label: 'New Campaign', to: '/campaigns', icon: Megaphone, color: 'bg-accent-500' },
  { label: 'View Analytics', to: '/analytics', icon: BarChart3, color: 'bg-success' },
];

export default function DashboardPage() {
  const { data, isLoading } = useAnalyticsOverview();
  const { user } = useAuthStore();

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={`Welcome back${user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}`}
        subtitle="Here's what's happening with your campaign today."
      />

      {/* Stats */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Users}
            label="Total Voters"
            value={formatNumber(data?.totalVoters ?? 0)}
            to="/voters"
            iconBg="bg-primary-500"
          />
          <StatCard
            icon={Users}
            label="Field Agents"
            value={formatNumber(data?.totalAgents ?? 0)}
            to="/agents"
            iconBg="bg-secondary-500"
          />
          <StatCard
            icon={Megaphone}
            label="Active Campaigns"
            value={data?.activeCampaigns ?? 0}
            to="/campaigns"
            iconBg="bg-accent-500"
          />
          <StatCard
            icon={FileText}
            label="Content Published"
            value={formatNumber(data?.contentPublished ?? 0)}
            to="/content"
            iconBg="bg-success"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick actions */}
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-surface-800 dark:text-surface-100">Quick Actions</h2>
          </CardHeader>
          <CardBody className="grid grid-cols-2 gap-2">
            {QUICK_ACTIONS.map(({ label, to, icon: Icon, color }) => (
              <Link
                key={to}
                to={to}
                className="flex flex-col items-center gap-2 rounded-brand-lg border border-surface-200 dark:border-surface-700 p-3 text-center hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-brand ${color}`}>
                  <Icon size={16} className="text-white" />
                </div>
                <span className="text-xs font-medium text-surface-700 dark:text-surface-200 leading-snug">
                  {label}
                </span>
              </Link>
            ))}
          </CardBody>
        </Card>

        {/* Reach summary */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader className="flex items-center justify-between">
              <h2 className="font-semibold text-surface-800 dark:text-surface-100">
                Campaign Reach
              </h2>
              <Link to="/analytics">
                <Button variant="ghost" size="sm">
                  View All <ArrowRight size={14} />
                </Button>
              </Link>
            </CardHeader>
            <CardBody className="space-y-4">
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-8 skeleton rounded-brand" />
                  ))}
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between p-3 rounded-brand bg-primary-50 dark:bg-primary-900/20">
                    <div className="flex items-center gap-3">
                      <TrendingUp size={18} className="text-primary-500" />
                      <span className="text-sm font-medium text-surface-800 dark:text-surface-100">
                        Total Reach
                      </span>
                    </div>
                    <span className="font-bold text-primary-600 dark:text-primary-400">
                      {formatNumber(data?.reachTotal ?? 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-brand bg-secondary-50 dark:bg-secondary-900/20">
                    <div className="flex items-center gap-3">
                      <BarChart3 size={18} className="text-secondary-500" />
                      <span className="text-sm font-medium text-surface-800 dark:text-surface-100">
                        Engagement Rate
                      </span>
                    </div>
                    <span className="font-bold text-secondary-600 dark:text-secondary-400">
                      {((data?.engagementRate ?? 0) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-xs text-surface-400 text-center pt-1">
                    Live charts available after connecting social channels
                  </p>
                </>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
