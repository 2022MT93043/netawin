import { Link } from 'react-router-dom';
import { Shield, Users, Flag, CheckSquare, Settings } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody, Stat, StatGrid } from '@/components/ui';
import { useAdminStats } from '@/hooks/useAdmin';

const adminSections = [
  { to: '/dashboard/admin/candidates', label: 'Candidate Management', Icon: Users, description: 'Manage registered candidates and their profiles' },
  { to: '/dashboard/admin/kyc', label: 'KYC Management', Icon: Shield, description: 'Review and approve identity verification requests' },
  { to: '/dashboard/admin/moderation', label: 'Moderation Queue', Icon: Flag, description: 'Review flagged content and user reports' },
  { to: '/dashboard/admin/feature-flags', label: 'Feature Flags', Icon: CheckSquare, description: 'Toggle platform features globally' },
  { to: '/dashboard/admin/at-risk-areas', label: 'At-Risk Areas', Icon: Flag, description: 'Review candidate risk and regional alerts' },
  { to: '/dashboard/admin/plan-features', label: 'Plan Features', Icon: Settings, description: 'Configure features available on each billing plan' },
];

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useAdminStats();

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Admin Dashboard"
        subtitle="Platform administration and operations"
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Admin' }]}
      />

      {/* Platform KPIs */}
      <StatGrid cols={4}>
        <Stat
          label="Total Candidates"
          value={isLoading ? '...' : (stats?.totalCandidates.toLocaleString() ?? '0')}
          icon={<Users size={20} />}
          iconColor="bg-primary-500"
        />
        <Stat
          label="Active Subscriptions"
          value={isLoading ? '...' : (stats?.activeSubscriptions.toLocaleString() ?? '0')}
          icon={<CheckSquare size={20} />}
          iconColor="bg-success"
        />
        <Stat
          label="MRR"
          value={isLoading ? '...' : `₹${(stats?.mrr ?? 0).toLocaleString()}`}
          icon={<Users size={20} />}
          iconColor="bg-accent-500"
        />
        <Stat
          label="Content Published (Today)"
          value={isLoading ? '...' : (stats?.contentPublishedToday.toLocaleString() ?? '0')}
          icon={<Flag size={20} />}
          iconColor="bg-info"
        />
      </StatGrid>

      {/* Quick Action Cards */}
      <div>
        <h3 className="text-lg font-semibold mb-4 text-surface-800 dark:text-surface-100">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {adminSections.map(({ to, label, Icon, description }) => (
            <Link key={to} to={to}>
              <Card hover className="h-full">
                <CardBody className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-error/10 text-error">
                      <Icon size={20} />
                    </div>
                    <h3 className="font-semibold text-surface-800 dark:text-surface-100">{label}</h3>
                  </div>
                  <p className="text-sm text-surface-500">{description}</p>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
