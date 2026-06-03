import { Users, UserCheck, Megaphone, TrendingUp, BarChart3 } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Stat, StatGrid } from '@/components/ui/Stat';
import { SupportDistributionChart } from '@/components/analytics/SupportDistributionChart';
import { useAnalyticsOverview } from '@/hooks/useAnalytics';
import { Card, CardBody } from '@/components/ui/Card';

/**
 * DashboardPage provides a high-level overview of the campaign's performance,
 * voter base distribution, and engagement metrics.
 */
export default function DashboardPage() {
  const { data: overview, isLoading } = useAnalyticsOverview();

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Dashboard Overview"
        subtitle="Real-time campaign performance and voter insights"
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }]}
      />

      {/* Top Level KPIs */}
      <StatGrid cols={4}>
        <Stat
          label="Total Voters"
          value={isLoading ? '...' : (overview?.totalVoters.toLocaleString() ?? '0')}
          trend="+2.5%"
          trendDir="up"
          icon={<Users size={20} />}
          iconColor="bg-primary-500"
        />
        <Stat
          label="Field Agents"
          value={isLoading ? '...' : (overview?.totalAgents.toLocaleString() ?? '0')}
          icon={<UserCheck size={20} />}
          iconColor="bg-success"
        />
        <Stat
          label="Active Campaigns"
          value={isLoading ? '...' : (overview?.activeCampaigns.toLocaleString() ?? '0')}
          icon={<Megaphone size={20} />}
          iconColor="bg-accent-500"
        />
        <Stat
          label="Engagement Rate"
          value={isLoading ? '...' : `${((overview?.engagementRate ?? 0) * 100).toFixed(1)}%`}
          trend="+0.8%"
          trendDir="up"
          icon={<TrendingUp size={20} />}
          iconColor="bg-info"
        />
      </StatGrid>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content: Reach Analytics */}
        <div className="lg:col-span-2">
          <Card className="bg-[#1E2A3A] border-white/5 h-full min-h-[400px]">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-white">Channel Performance</h3>
              <p className="text-sm text-surface-400">
                Reach and impressions across digital platforms
              </p>
            </div>
            <CardBody className="flex items-center justify-center h-full pb-20">
              <div className="text-center text-surface-500">
                <BarChart3 size={48} className="mx-auto mb-2 opacity-20" />
                <p>Platform reach visualization loading...</p>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Secondary Content: Sentiment Analysis */}
        <div className="h-full">
          <SupportDistributionChart />
        </div>
      </div>
    </div>
  );
}
