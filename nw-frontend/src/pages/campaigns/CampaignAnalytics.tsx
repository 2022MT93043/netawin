import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardBody, CardHeader } from '@/components/ui';
import { Badge } from '@/components/ui/Badge';
import { Calendar, Users, TrendingUp, Target } from 'lucide-react';
import type { Campaign } from '@/types';

interface AnalyticsData {
  contentPublished: number;
  reach: number;
  agentsActive: number;
  engagementRate: number;
  daysRemaining: number;
  budgetUsedPercentage: number;
  plannedEventsCount: number;
  completedEventsCount: number;
}

function StatCard({
  icon: Icon,
  label,
  value,
  unit,
  trend,
}: {
  icon: typeof Calendar;
  label: string;
  value: number | string;
  unit?: string;
  trend?: number;
}) {
  return (
    <div className="bg-white dark:bg-surface-800 rounded-lg p-4 border border-surface-200 dark:border-surface-700">
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-900/20 text-primary-600">
          <Icon size={20} />
        </div>
        {trend !== undefined && (
          <Badge variant={trend >= 0 ? 'success' : 'error'} size="sm">
            {trend >= 0 ? '+' : ''}{trend}%
          </Badge>
        )}
      </div>
      <p className="text-sm text-surface-600 dark:text-surface-400 mb-1">{label}</p>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-surface-800 dark:text-surface-100">
          {value}
        </span>
        {unit && <span className="text-sm text-surface-500">{unit}</span>}
      </div>
    </div>
  );
}

function TimelineChart({ data }: { data: any[] }) {
  return (
    <Card>
      <CardHeader>
        <h3 className="font-semibold text-lg">Campaign Progress</h3>
      </CardHeader>
      <CardBody>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="week" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="planned"
              stroke="#8b5cf6"
              strokeWidth={2}
              name="Planned Events"
            />
            <Line
              type="monotone"
              dataKey="completed"
              stroke="#10b981"
              strokeWidth={2}
              name="Completed Events"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardBody>
    </Card>
  );
}

function ReachChart({ data }: { data: any[] }) {
  return (
    <Card>
      <CardHeader>
        <h3 className="font-semibold text-lg">Content Reach by Channel</h3>
      </CardHeader>
      <CardBody>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="channel" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="reach" fill="#3b82f6" name="Reach" />
            <Bar dataKey="engagement" fill="#10b981" name="Engagement" />
          </BarChart>
        </ResponsiveContainer>
      </CardBody>
    </Card>
  );
}

export function CampaignAnalytics({ campaign }: { campaign: Campaign }) {
  // Generate mock analytics data for now
  // In a real app, this would come from an API endpoint
  const analytics: AnalyticsData = {
    contentPublished: 24,
    reach: 15420,
    agentsActive: 8,
    engagementRate: 8.5,
    daysRemaining: campaign.endDate
      ? Math.max(0, Math.ceil((new Date(campaign.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
      : 0,
    budgetUsedPercentage: campaign.budget && campaign.spent ? Math.round((campaign.spent / campaign.budget) * 100) : 0,
    plannedEventsCount: 18,
    completedEventsCount: 12,
  };

  const timelineData = [
    { week: 'Week 1', planned: 3, completed: 2 },
    { week: 'Week 2', planned: 5, completed: 4 },
    { week: 'Week 3', planned: 4, completed: 4 },
    { week: 'Week 4', planned: 6, completed: 2 },
  ];

  const reachData = [
    { channel: 'Facebook', reach: 4200, engagement: 320 },
    { channel: 'WhatsApp', reach: 3800, engagement: 280 },
    { channel: 'SMS', reach: 4100, engagement: 180 },
    { channel: 'Email', reach: 2920, engagement: 240 },
    { channel: 'Telegram', reach: 400, engagement: 80 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={TrendingUp}
          label="Content Published"
          value={analytics.contentPublished}
          unit="items"
          trend={12}
        />
        <StatCard
          icon={Users}
          label="Total Reach"
          value={analytics.reach.toLocaleString()}
          unit="people"
          trend={8}
        />
        <StatCard
          icon={Users}
          label="Active Agents"
          value={analytics.agentsActive}
          unit="agents"
          trend={2}
        />
        <StatCard
          icon={Target}
          label="Engagement Rate"
          value={analytics.engagementRate.toFixed(1)}
          unit="%"
          trend={-1}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-lg">Campaign Timeline</h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Days Remaining</span>
                  <span className="text-sm font-bold text-primary-600">
                    {analytics.daysRemaining} days
                  </span>
                </div>
                <div className="w-full bg-surface-200 dark:bg-surface-700 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-primary-600 h-full transition-all"
                    style={{
                      width: `${Math.max(0, Math.min(100, (analytics.daysRemaining / 90) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Events Progress</span>
                  <span className="text-sm font-bold text-primary-600">
                    {analytics.completedEventsCount} / {analytics.plannedEventsCount}
                  </span>
                </div>
                <div className="w-full bg-surface-200 dark:bg-surface-700 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-success-600 h-full transition-all"
                    style={{
                      width: `${(analytics.completedEventsCount / analytics.plannedEventsCount) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {campaign.budget && (
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Budget Used</span>
                    <span className="text-sm font-bold text-primary-600">
                      {analytics.budgetUsedPercentage}%
                    </span>
                  </div>
                  <div className="w-full bg-surface-200 dark:bg-surface-700 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        analytics.budgetUsedPercentage > 80
                          ? 'bg-error-600'
                          : analytics.budgetUsedPercentage > 60
                            ? 'bg-warning-600'
                            : 'bg-success-600'
                      }`}
                      style={{ width: `${analytics.budgetUsedPercentage}%` }}
                    />
                  </div>
                  {campaign.budget && campaign.spent && (
                    <p className="text-xs text-surface-500 mt-1">
                      ₹{campaign.spent.toLocaleString()} / ₹{campaign.budget.toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="font-semibold text-lg">Quick Stats</h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-surface-200 dark:border-surface-700">
                <span className="text-sm text-surface-600 dark:text-surface-400">
                  Campaign Status
                </span>
                <Badge variant="info">{campaign.status}</Badge>
              </div>

              <div className="flex justify-between items-center pb-3 border-b border-surface-200 dark:border-surface-700">
                <span className="text-sm text-surface-600 dark:text-surface-400">
                  Total Events Planned
                </span>
                <span className="text-sm font-semibold">
                  {analytics.plannedEventsCount}
                </span>
              </div>

              <div className="flex justify-between items-center pb-3 border-b border-surface-200 dark:border-surface-700">
                <span className="text-sm text-surface-600 dark:text-surface-400">
                  Events Completed
                </span>
                <span className="text-sm font-semibold text-success-600">
                  {analytics.completedEventsCount}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-surface-600 dark:text-surface-400">
                  Completion Rate
                </span>
                <span className="text-sm font-semibold">
                  {Math.round(
                    (analytics.completedEventsCount / analytics.plannedEventsCount) * 100
                  )}%
                </span>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <TimelineChart data={timelineData} />
      <ReachChart data={reachData} />
    </div>
  );
}
