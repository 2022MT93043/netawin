import { useState } from 'react';
import { Users, Megaphone, CheckCircle, Activity } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody, CardHeader, Tabs, TabList, Tab, TabPanel, Badge } from '@/components/ui';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { useAnalyticsOverview, useSocialPerformance, useVoterStats, useAgentPerformance } from '@/hooks/useAnalytics';
import { formatNumber } from '@/utils/format';
import BoothIntelligencePage from './BoothIntelligencePage';

// ── Helpers ───────────────────────────────────────────────────────────────────

function today() { return new Date().toISOString().split('T')[0]!; }
function daysAgo(n: number) {
  const d = new Date(); d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0]!;
}

type Tab = 'overview' | 'social' | 'voters' | 'agents' | 'booths';

const SUPPORT_LABELS: Record<string, string> = {
  CONFIRMED_SUPPORTER: 'Confirmed',
  LIKELY_SUPPORTER: 'Likely',
  SWING: 'Swing',
  LIKELY_OPPOSITION: 'Likely Opp',
  OPPOSITION: 'Opposition',
  UNKNOWN: 'Unknown',
};

const SUPPORT_COLORS: Record<string, string> = {
  CONFIRMED_SUPPORTER: '#22c55e',
  LIKELY_SUPPORTER:    '#3b82f6',
  SWING:               '#f59e0b',
  LIKELY_OPPOSITION:   '#f97316',
  OPPOSITION:          '#ef4444',
  UNKNOWN:             '#6b7280',
};

const CHART_COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#3b82f6', '#ef4444', '#ec4899', '#14b8a6'];

// ── Stat Card ─────────────────────────────────────────────────────────────────

function StatCard({
  icon: Icon, label, value, subtext, color,
}: {
  icon: typeof Users; label: string; value: string | number; subtext?: string; color: string;
}) {
  return (
    <Card>
      <CardBody className="flex items-start gap-4">
        <div className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${color}`}>
          <Icon size={20} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-surface-400">{label}</p>
          <p className="mt-0.5 text-2xl font-bold text-white">{value}</p>
          {subtext && <p className="mt-0.5 text-xs text-surface-500">{subtext}</p>}
        </div>
      </CardBody>
    </Card>
  );
}

// ── Overview Tab ──────────────────────────────────────────────────────────────

function OverviewTab() {
  const from30 = daysAgo(30);
  const to = today();
  const { data, isLoading } = useAnalyticsOverview(from30, to);
  const { data: social, isLoading: loadingSocial } = useSocialPerformance(from30, to);

  const confirmedSupporters = data?.supportBreakdown?.CONFIRMED_SUPPORTER ?? 0;

  // Group social rows by date for the line chart
  const reachByDate: Record<string, number> = {};
  for (const row of social ?? []) {
    reachByDate[row.date] = (reachByDate[row.date] ?? 0) + row.reach;
  }
  const lineData = Object.entries(reachByDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, reach]) => ({ date: date.slice(5), reach })); // trim year

  // Bar: jobs published per channel
  const channelJobs: Record<string, number> = {};
  for (const row of social ?? []) {
    channelJobs[row.channel] = (channelJobs[row.channel] ?? 0) + row.jobCount;
  }
  const barData = Object.entries(channelJobs).map(([channel, jobs]) => ({ channel, jobs }));

  return (
    <div className="space-y-6">
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Users}      label="Total Voters"          value={formatNumber(data?.voters.total ?? 0)}      color="bg-primary-600" />
          <StatCard icon={CheckCircle} label="Contacted (Consented)" value={formatNumber(data?.voters.consented ?? 0)} subtext={`${data?.voters.consentRate ?? 0}% consent rate`} color="bg-success-600" />
          <StatCard icon={Megaphone}  label="Confirmed Supporters"   value={formatNumber(confirmedSupporters)}          color="bg-info-600" />
          <StatCard icon={Activity}   label="Agents Active"          value={formatNumber(data?.agents.active ?? 0)}    subtext={`of ${data?.agents.total ?? 0} total`} color="bg-warning-600" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-white text-sm">Reach — Last 30 Days</h2>
          </CardHeader>
          <CardBody>
            {loadingSocial ? (
              <div className="h-48"><TableSkeleton rows={3} /></div>
            ) : lineData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-surface-500 text-sm">No social data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
                  <Tooltip
                    contentStyle={{ background: '#1e2a3a', border: '1px solid #ffffff10', borderRadius: 8 }}
                    labelStyle={{ color: '#cbd5e1' }}
                    itemStyle={{ color: '#6366f1' }}
                  />
                  <Line type="monotone" dataKey="reach" stroke="#6366f1" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-semibold text-white text-sm">Published Posts by Channel</h2>
          </CardHeader>
          <CardBody>
            {loadingSocial ? (
              <div className="h-48"><TableSkeleton rows={3} /></div>
            ) : barData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-surface-500 text-sm">No publish data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="channel" tick={{ fill: '#94a3b8', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} width={30} />
                  <Tooltip
                    contentStyle={{ background: '#1e2a3a', border: '1px solid #ffffff10', borderRadius: 8 }}
                    labelStyle={{ color: '#cbd5e1' }}
                    itemStyle={{ color: '#22c55e' }}
                  />
                  <Bar dataKey="jobs" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

// ── Social Tab ────────────────────────────────────────────────────────────────

const CHANNEL_OPTIONS = [
  '', 'FACEBOOK', 'INSTAGRAM', 'WHATSAPP', 'TWITTER',
  'TELEGRAM', 'YOUTUBE', 'SMS', 'KOO', 'SHARECHAT',
];

function SocialTab() {
  const [channel, setChannel] = useState('');
  const [dateFrom, setDateFrom] = useState(daysAgo(30));
  const [dateTo, setDateTo]     = useState(today());

  const { data: rows = [], isLoading } = useSocialPerformance(dateFrom, dateTo, channel || undefined);

  // Aggregate totals per channel
  const byChannel: Record<string, { reach: number; impressions: number; engagement: number; jobs: number }> = {};
  for (const r of rows) {
    if (!byChannel[r.channel]) byChannel[r.channel] = {
      reach: 0,
      impressions: 0,
      engagement: 0,
      jobs: 0,
    };
    byChannel[r.channel]!.reach       += r.reach;
    byChannel[r.channel]!.impressions += r.impressions;
    byChannel[r.channel]!.engagement  += r.engagement;
    byChannel[r.channel]!.jobs        += r.jobCount;
  }

  // Line chart: daily reach for selected channel (or total)
  const reachByDate: Record<string, number> = {};
  for (const r of rows) {
    if (channel && r.channel !== channel) continue;
    reachByDate[r.date] = (reachByDate[r.date] ?? 0) + r.reach;
  }
  const lineData = Object.entries(reachByDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, reach]) => ({ date: date.slice(5), reach }));

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
          className="bg-[#0F1923] border border-white/10 text-surface-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500" />
        <span className="text-surface-500 text-sm">to</span>
        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
          className="bg-[#0F1923] border border-white/10 text-surface-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500" />
        <select value={channel} onChange={(e) => setChannel(e.target.value)}
          className="bg-[#0F1923] border border-white/10 text-surface-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500">
          {CHANNEL_OPTIONS.map((c) => <option key={c} value={c}>{c || 'All Channels'}</option>)}
        </select>
      </div>

      {/* Channel performance cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : Object.keys(byChannel).length === 0 ? (
        <div className="bg-[#1E2A3A] rounded-xl p-8 text-center text-surface-500 text-sm">
          No social data for the selected range.
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {Object.entries(byChannel).map(([ch, stats]) => {
            const engRate = stats.reach > 0 ? (stats.engagement / stats.reach) * 100 : 0;
            return (
              <div
                key={ch}
                className="bg-[#1E2A3A] border border-white/5 rounded-xl p-4 space-y-4 hover:border-primary-500/30 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <p className="text-sm font-bold text-white tracking-tight">{ch}</p>
                  <Badge variant="info" className="text-[10px] py-0 px-1.5">{stats.jobs} Posts</Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-surface-400">Total Reach</span>
                    <span className="text-white font-medium">{formatNumber(stats.reach)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-surface-400">Impressions</span>
                    <span className="text-white font-medium">{formatNumber(stats.impressions)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-surface-400">Engagement</span>
                    <span className="text-white font-medium">{formatNumber(stats.engagement)}</span>
                  </div>
                  <div className="pt-2 border-t border-white/5 flex justify-between items-center">
                    <span className="text-[10px] uppercase text-surface-500 font-bold">Eng. Rate</span>
                    <span className="text-sm font-bold text-primary-400">
                      {engRate.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-1 w-full bg-surface-800 rounded-full overflow-hidden">
                    <div className="h-full bg-primary-500" style={{ width: `${Math.min(engRate * 5, 100)}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reach trend line chart */}
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-white text-sm">
            Reach Trend {channel ? `— ${channel}` : '(All Channels)'}
          </h2>
        </CardHeader>
        <CardBody>
          {lineData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-surface-500 text-sm">
              No data for this range
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
                <Tooltip contentStyle={{ background: '#1e2a3a', border: '1px solid #ffffff10', borderRadius: 8 }} labelStyle={{ color: '#cbd5e1' }} />
                <Line type="monotone" dataKey="reach" stroke="#6366f1" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

// ── Voters Tab ────────────────────────────────────────────────────────────────

function VotersTab() {
  const { data, isLoading } = useVoterStats();

  const supportData = Object.entries(data?.bySupport ?? {}).map(([key, value]) => ({
    name: SUPPORT_LABELS[key] ?? key,
    value,
    color: SUPPORT_COLORS[key] ?? '#6b7280',
  }));

  const genderData = Object.entries(data?.byGender ?? {}).map(([gender, count]) => ({
    gender: gender === 'MALE' ? 'Male' : gender === 'FEMALE' ? 'Female' : 'Other',
    count,
  }));

  const ageData = data?.byAgeBand
    ? (['18-25', '26-35', '36-50', '51+'] as const).map((range) => ({
      range,
      count: data.byAgeBand?.[range] ?? 0,
    }))
    : [];

  return (
    <div className="space-y-6">
      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CardSkeleton /><CardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Support status pie */}
          <Card>
            <CardHeader><h2 className="font-semibold text-white text-sm">Support Status Distribution</h2></CardHeader>
            <CardBody>
              {supportData.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-surface-500 text-sm">No data</div>
              ) : (
                <div className="flex items-center gap-4">
                  <ResponsiveContainer width="55%" height={200}>
                    <PieChart>
                      <Pie data={supportData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                        dataKey="value" paddingAngle={2}>
                        {supportData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#1e2a3a', border: '1px solid #ffffff10', borderRadius: 8 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex-1 space-y-1.5">
                    {supportData.map((d) => (
                      <div key={d.name} className="flex items-center gap-2 text-xs">
                        <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
                        <span className="text-surface-300 flex-1">{d.name}</span>
                        <span className="text-white font-medium">{formatNumber(d.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Gender split bar */}
          <Card>
            <CardHeader><h2 className="font-semibold text-white text-sm">Voters by Gender</h2></CardHeader>
            <CardBody>
              {genderData.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-surface-500 text-sm">No data</div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={genderData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                    <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis type="category" dataKey="gender" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} width={50} />
                    <Tooltip contentStyle={{ background: '#1e2a3a', border: '1px solid #ffffff10', borderRadius: 8 }} />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                      {genderData.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardBody>
          </Card>
        </div>
      )}

      {/* Top booths bar */}
      {!isLoading && (data?.topBooths ?? []).length > 0 && (
        <Card>
          <CardHeader><h2 className="font-semibold text-white text-sm">Top Booths by Voter Count</h2></CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={(data?.topBooths ?? []).slice(0, 15)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="booth" tick={{ fill: '#94a3b8', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
                <Tooltip contentStyle={{ background: '#1e2a3a', border: '1px solid #ffffff10', borderRadius: 8 }} />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

// ── Agents Tab ────────────────────────────────────────────────────────────────

function AgentsTab() {
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo]     = useState(today());
  const { data: agents = [], isLoading } = useAgentPerformance(from, to);

  const sorted = [...agents].sort((a, b) => b.tasksCompleted - a.tasksCompleted);
  const top10  = sorted.slice(0, 10).map((a) => ({ name: a.name.split(' ')[0], tasks: a.tasksCompleted }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 items-center">
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)}
          className="bg-[#0F1923] border border-white/10 text-surface-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500" />
        <span className="text-surface-500 text-sm">to</span>
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)}
          className="bg-[#0F1923] border border-white/10 text-surface-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* KPI table */}
        <Card>
          <CardHeader><h2 className="font-semibold text-white text-sm">Agent KPIs</h2></CardHeader>
          {isLoading ? (
            <CardBody><TableSkeleton rows={5} /></CardBody>
          ) : agents.length === 0 ? (
            <CardBody className="text-center text-surface-500 text-sm py-8">No agent data for this range.</CardBody>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/5">
                    {['Name', 'Level', 'Assigned', 'Completed', 'Completion %', 'Last Active'].map((h) => (
                      <th key={h} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-surface-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {sorted.map((a) => {
                    const total = a.tasksCompleted + a.tasksPending;
                    const rate  = total > 0 ? Math.round((a.tasksCompleted / total) * 100) : 0;
                    return (
                      <tr key={a.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-sm text-white font-medium">{a.name}</td>
                        <td className="px-4 py-3">
                          <Badge variant="default" className="text-xs">{a.level.replace(/_/g, ' ')}</Badge>
                        </td>
                        <td className="px-4 py-3 text-sm text-surface-300">{total}</td>
                        <td className="px-4 py-3 text-sm text-success-400">{a.tasksCompleted}</td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-12 h-1.5 bg-white/10 rounded-full overflow-hidden">
                              <div className="h-full bg-primary-500 rounded-full" style={{ width: `${rate}%` }} />
                            </div>
                            <span className="text-surface-300 text-xs">{rate}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-surface-300">{a.lastActiveAt ? new Date(a.lastActiveAt).toLocaleDateString() : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Top 10 bar chart */}
        <Card>
          <CardHeader><h2 className="font-semibold text-white text-sm">Top 10 Agents by Tasks Completed</h2></CardHeader>
          <CardBody>
            {top10.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-surface-500 text-sm">No data</div>
            ) : (
              <ResponsiveContainer width="100%" height={top10.length * 32 + 40}>
                <BarChart data={top10} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} width={70} />
                  <Tooltip contentStyle={{ background: '#1e2a3a', border: '1px solid #ffffff10', borderRadius: 8 }} />
                  <Bar dataKey="tasks" fill="#6366f1" radius={[0, 4, 4, 0]}>
                    {top10.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Analytics"
        subtitle="Campaign performance and outreach insights"
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Analytics' }]}
      />

      <Tabs value={activeTab} onChange={(value) => setActiveTab(value as Tab)} variant="underline" className="px-6 pt-2">
        <TabList>
          <Tab value="overview">Overview</Tab>
          <Tab value="social">Social Performance</Tab>
          <Tab value="voters">Voters</Tab>
          <Tab value="agents">Agents</Tab>
          <Tab value="booths">Booth Intel</Tab>
        </TabList>
      </Tabs>

      <TabPanel value="overview"><OverviewTab /></TabPanel>
      <TabPanel value="social"><SocialTab /></TabPanel>
      <TabPanel value="voters"><VotersTab /></TabPanel>
      <TabPanel value="agents"><AgentsTab /></TabPanel>
      <TabPanel value="booths"><BoothIntelligencePage /></TabPanel>
    </div>
  );
}
