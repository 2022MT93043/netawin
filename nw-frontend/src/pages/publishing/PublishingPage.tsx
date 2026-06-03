import { useState } from 'react';
import {
  Send,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Plus,
  RotateCcw,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardBody } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { TableSkeleton } from '@/components/ui/Skeleton';
import {
  usePublishJobs,
  useSchedulePublish,
  useRetryPublishJob,
  useCancelPublishJob,
  useChannelConnections,
  useDisconnectChannel,
  useBroadcastLists,
  useCreateBroadcastList,
  useDeleteBroadcastList,
} from '@/hooks/usePublishing';
import { useContentList } from '@/hooks/useContent';
import { keys } from '@/lib/queryKeys';
import { formatDateTime, formatDate } from '@/utils/format';
import type { PublishChannel, PublishJob, PublishStatus } from '@/types';

// ── Constants ─────────────────────────────────────────────────────────────────

type BadgeVariant = 'default' | 'info' | 'warning' | 'success' | 'error';

const STATUS_META: Record<PublishStatus, { label: string; icon: typeof Clock; variant: BadgeVariant }> = {
  DRAFT:      { label: 'Draft',      icon: AlertCircle, variant: 'default' },
  SCHEDULED:  { label: 'Scheduled',  icon: Clock,       variant: 'info' },
  PUBLISHING: { label: 'Publishing', icon: RefreshCw,   variant: 'warning' },
  PUBLISHED:  { label: 'Published',  icon: CheckCircle, variant: 'success' },
  FAILED:     { label: 'Failed',     icon: XCircle,     variant: 'error' },
};

const CHANNEL_COLORS: Record<string, string> = {
  FACEBOOK:  'bg-blue-600',
  INSTAGRAM: 'bg-pink-600',
  WHATSAPP:  'bg-green-600',
  TWITTER:   'bg-sky-500',
  TELEGRAM:  'bg-cyan-600',
  YOUTUBE:   'bg-red-600',
  KOO:       'bg-yellow-600',
  SHARECHAT: 'bg-orange-600',
  SMS:       'bg-purple-600',
  LINKEDIN:  'bg-blue-800',
  EMAIL:     'bg-gray-600',
};

const ALL_CHANNELS: PublishChannel[] = [
  'FACEBOOK', 'INSTAGRAM', 'WHATSAPP', 'TWITTER', 'TELEGRAM',
  'YOUTUBE', 'KOO', 'SHARECHAT', 'SMS', 'LINKEDIN',
];

const STATUS_FILTER_TABS: { value: PublishStatus | ''; label: string }[] = [
  { value: '',           label: 'All' },
  { value: 'SCHEDULED',  label: 'Scheduled' },
  { value: 'PUBLISHING', label: 'Publishing' },
  { value: 'PUBLISHED',  label: 'Published' },
  { value: 'FAILED',     label: 'Failed' },
];

// ── Channel Status Cards ──────────────────────────────────────────────────────

function ChannelCard({
  channel,
  connected,
  accountName,
  onConnect,
  onDisconnect,
}: {
  channel: PublishChannel;
  connected: boolean;
  accountName?: string;
  onConnect: (ch: PublishChannel) => void;
  onDisconnect: (ch: PublishChannel) => void;
}) {
  const color = CHANNEL_COLORS[channel] ?? 'bg-surface-600';
  return (
    <div className="bg-[#1E2A3A] border border-white/5 rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${color}`} />
          <span className="text-sm font-semibold text-white">{channel}</span>
        </div>
        {connected ? (
          <Badge variant="success" className="text-xs flex items-center gap-1">
            <Wifi size={10} /> Connected
          </Badge>
        ) : (
          <Badge variant="default" className="text-xs flex items-center gap-1">
            <WifiOff size={10} /> Disconnected
          </Badge>
        )}
      </div>
      {accountName && (
        <p className="text-xs text-surface-400 truncate">{accountName}</p>
      )}
      {connected ? (
        <Button
          variant="outline"
          size="sm"
          className="w-full text-error-400 border-error-500/30 hover:bg-error-500/10"
          onClick={() => onDisconnect(channel)}
        >
          Disconnect
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => onConnect(channel)}
        >
          Connect
        </Button>
      )}
    </div>
  );
}

// ── Connect Channel Modal (OAuth stub) ────────────────────────────────────────

function ConnectChannelModal({
  channel,
  onClose,
}: {
  channel: PublishChannel;
  onClose: () => void;
}) {
  return (
    <Modal
      open
      onClose={onClose}
      title={`Connect ${channel}`}
      size="sm"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => {
              window.open(`#oauth-placeholder-${channel.toLowerCase()}`, '_blank');
              onClose();
            }}
          >
            Authorize via OAuth
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-surface-300">
          You will be redirected to <strong className="text-white">{channel}</strong> to authorize
          NetaWin to publish on your behalf.
        </p>
        <div className="bg-[#0F1923] border border-white/5 rounded-lg p-3 text-xs text-surface-400">
          OAuth integration for <strong>{channel}</strong> is pending configuration.
          Contact your admin to complete channel setup.
        </div>
      </div>
    </Modal>
  );
}

// ── Schedule Publish Modal ────────────────────────────────────────────────────

function ScheduleModal({
  connectedChannels,
  onClose,
}: {
  connectedChannels: PublishChannel[];
  onClose: () => void;
}) {
  const [contentSearch, setContentSearch] = useState('');
  const [selectedContentId, setSelectedContentId] = useState('');
  const [selectedContentTitle, setSelectedContentTitle] = useState('');
  const [selectedChannels, setSelectedChannels] = useState<PublishChannel[]>([]);
  const [scheduledAt, setScheduledAt] = useState('');

  const { data: contentData, isLoading: loadingContent } = useContentList({
    status: 'APPROVED',
    search: contentSearch || undefined,
    limit: 10,
  });

  const { mutate: schedule, isPending } = useSchedulePublish();

  const toggleChannel = (ch: PublishChannel) =>
    setSelectedChannels((prev) =>
      prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch],
    );

  const canSubmit = selectedContentId && selectedChannels.length > 0 && scheduledAt;

  function handleSubmit() {
    if (!canSubmit) return;
    schedule(
      { contentId: selectedContentId, channels: selectedChannels, scheduledAt },
      { onSuccess: onClose },
    );
  }

  const channelOptions = connectedChannels.length > 0 ? connectedChannels : ALL_CHANNELS;

  return (
    <Modal
      open
      onClose={onClose}
      title="Schedule New Post"
      size="lg"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} loading={isPending} disabled={!canSubmit}>
            <Send size={14} className="mr-2" /> Schedule
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Content picker */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-surface-300">Content (Approved)</label>
          <Input
            placeholder="Search approved content..."
            value={contentSearch}
            onChange={(e) => setContentSearch(e.target.value)}
          />
          {selectedContentId && (
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-500/10 border border-primary-500/30 rounded-lg text-sm text-primary-300">
              <CheckCircle size={14} />
              <span className="truncate">{selectedContentTitle}</span>
              <button
                className="ml-auto text-surface-400 hover:text-white"
                onClick={() => { setSelectedContentId(''); setSelectedContentTitle(''); }}
              >
                <XCircle size={14} />
              </button>
            </div>
          )}
          {!selectedContentId && (
            <div className="max-h-48 overflow-y-auto rounded-lg border border-white/5 bg-[#0F1923] divide-y divide-white/5">
              {loadingContent ? (
                <div className="p-3 text-sm text-surface-400">Loading…</div>
              ) : (contentData?.items ?? []).length === 0 ? (
                <div className="p-3 text-sm text-surface-400">No approved content found.</div>
              ) : (
                (contentData?.items ?? []).map((c: any) => (
                  <button
                    key={c.id}
                    type="button"
                    className="w-full text-left px-3 py-2 hover:bg-white/5 transition-colors"
                    onClick={() => {
                      setSelectedContentId(c.id);
                      setSelectedContentTitle(c.title || c.id);
                    }}
                  >
                    <p className="text-sm text-white truncate">{c.title || 'Untitled'}</p>
                    <p className="text-xs text-surface-500 truncate">{c.body}</p>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Channel multi-select */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-surface-300">
            Channels
            {connectedChannels.length === 0 && (
              <span className="ml-2 text-xs text-warning-400">(showing all — no channels connected)</span>
            )}
          </label>
          <div className="flex flex-wrap gap-2">
            {channelOptions.map((ch) => {
              const on = selectedChannels.includes(ch);
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => toggleChannel(ch)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    on
                      ? 'bg-primary-600 border-primary-500 text-white'
                      : 'bg-transparent border-white/10 text-surface-400 hover:border-white/30'
                  }`}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        </div>

        {/* Datetime picker */}
        <Input
          label="Schedule Date & Time"
          type="datetime-local"
          required
          value={scheduledAt}
          onChange={(e) => setScheduledAt(e.target.value)}
          hint="Must be in the future"
        />
      </div>
    </Modal>
  );
}

// ── Retry Modal ───────────────────────────────────────────────────────────────

function RetryModal({ job, onClose }: { job: PublishJob; onClose: () => void }) {
  const [scheduledAt, setScheduledAt] = useState('');
  const { mutate: retry, isPending } = useRetryPublishJob();

  return (
    <Modal
      open
      onClose={onClose}
      title="Retry Failed Job"
      size="sm"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => retry({ job, scheduledAt }, { onSuccess: onClose })}
            loading={isPending}
            disabled={!scheduledAt}
          >
            <RotateCcw size={14} className="mr-2" /> Re-queue
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-surface-300">
          Cancel the failed job and schedule a new one for{' '}
          <strong className="text-white">{job.channel}</strong>.
        </p>
        {job.errorMessage && (
          <div className="bg-error-500/10 border border-error-500/20 rounded-lg p-3 text-xs text-error-300">
            {job.errorMessage}
          </div>
        )}
        <Input
          label="New Schedule Time"
          type="datetime-local"
          required
          value={scheduledAt}
          onChange={(e) => setScheduledAt(e.target.value)}
        />
      </div>
    </Modal>
  );
}

// ── Create Broadcast List Modal ───────────────────────────────────────────────

function CreateBroadcastListModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [boothNumbers, setBoothNumbers] = useState('');
  const [tags, setTags] = useState('');
  const { mutate: create, isPending } = useCreateBroadcastList();

  function handleSubmit() {
    if (!name.trim()) return;
    create(
      {
        name: name.trim(),
        description: description.trim() || undefined,
        filters: {
          boothNumbers: boothNumbers ? boothNumbers.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
          tags: tags ? tags.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
        },
      },
      { onSuccess: onClose },
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Create Broadcast List"
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} loading={isPending} disabled={!name.trim()}>
            Create List
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <Input
          label="List Name"
          required
          placeholder="e.g. Booth 42 Supporters"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          label="Description (optional)"
          placeholder="What this list is for…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <Input
          label="Booth Numbers (comma-separated)"
          placeholder="42, 43, 44"
          value={boothNumbers}
          onChange={(e) => setBoothNumbers(e.target.value)}
          hint="Filter voters by booth number"
        />
        <Input
          label="Tags (comma-separated)"
          placeholder="supporter, undecided"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
      </div>
    </Modal>
  );
}

// ── Broadcast Lists Tab ───────────────────────────────────────────────────────

function BroadcastListsTab() {
  const [showCreate, setShowCreate] = useState(false);
  const { data: lists = [], isLoading } = useBroadcastLists();
  const { mutate: deleteList } = useDeleteBroadcastList();

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setShowCreate(true)}>
          <Plus size={14} className="mr-2" /> New List
        </Button>
      </div>

      <Card>
        {isLoading ? (
          <CardBody><TableSkeleton rows={4} /></CardBody>
        ) : lists.length === 0 ? (
          <EmptyState
            icon={<Send size={28} />}
            title="No broadcast lists"
            description="Create a list to target specific voter groups for WhatsApp or SMS blasts."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5">
                  {['Name', 'Description', 'Voters', 'Created', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-surface-400">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {lists.map((list: any) => (
                  <tr key={list.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-white">{list.name}</td>
                    <td className="px-4 py-3 text-sm text-surface-400">{list.description || '—'}</td>
                    <td className="px-4 py-3 text-sm text-surface-300">
                      {list.voterCount != null ? list.voterCount.toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-500">{formatDate(list.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-error-400 hover:text-error-300"
                        onClick={() => {
                          if (confirm(`Delete "${list.name}"?`)) deleteList(list.id);
                        }}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {showCreate && <CreateBroadcastListModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

type Tab = 'jobs' | 'broadcast-lists';

export default function PublishingPage() {
  const [activeTab, setActiveTab] = useState<Tab>('jobs');
  const [statusFilter, setStatusFilter] = useState<PublishStatus | ''>('');
  const [channelFilter, setChannelFilter] = useState<PublishChannel | ''>('');
  const [showSchedule, setShowSchedule] = useState(false);
  const [retryJob, setRetryJob] = useState<PublishJob | null>(null);
  const [connectingChannel, setConnectingChannel] = useState<PublishChannel | null>(null);

  const qc = useQueryClient();

  const params = {
    ...(statusFilter && { status: statusFilter }),
    ...(channelFilter && { channel: channelFilter }),
  };
  const { data, isLoading } = usePublishJobs(params);
  const { data: channelConnections = [], isLoading: loadingChannels } = useChannelConnections();
  const { mutate: disconnect } = useDisconnectChannel();
  const { mutate: cancelJob } = useCancelPublishJob();

  const jobs = data?.items ?? [];
  const connectedChannels = channelConnections
    .filter((c) => c.connected)
    .map((c) => c.channel);

  const summaryStats = (['SCHEDULED', 'PUBLISHING', 'PUBLISHED', 'FAILED'] as PublishStatus[]).map(
    (s) => ({ status: s, count: jobs.filter((j) => j.status === s).length }),
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Publishing"
        subtitle="Schedule and monitor content distribution across channels"
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Publishing' }]}
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => qc.invalidateQueries({ queryKey: keys.publishing.all })}
            >
              <RefreshCw size={14} className="mr-1" /> Refresh
            </Button>
            <Button size="sm" onClick={() => setShowSchedule(true)}>
              <Plus size={14} className="mr-1" /> Schedule Post
            </Button>
          </div>
        }
      />

      {/* Channel Status Cards */}
      <div>
        <h2 className="text-sm font-semibold text-surface-400 uppercase tracking-wide mb-3">
          Connected Channels
        </h2>
        {loadingChannels ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-28 bg-[#1E2A3A] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {(channelConnections.length > 0 ? channelConnections : ALL_CHANNELS.map((ch) => ({ channel: ch, connected: false }))).map((c) => (
              <ChannelCard
                key={c.channel}
                channel={c.channel}
                connected={c.connected}
                accountName={(c as any).accountName}
                onConnect={(ch) => setConnectingChannel(ch)}
                onDisconnect={(ch) => {
                  if (confirm(`Disconnect ${ch}?`)) disconnect(ch);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-white/10">
        {([['jobs', 'Publish Jobs'], ['broadcast-lists', 'Broadcast Lists']] as [Tab, string][]).map(
          ([tab, label]) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-primary-500 text-primary-400'
                  : 'border-transparent text-surface-500 hover:text-surface-300'
              }`}
            >
              {label}
            </button>
          ),
        )}
      </div>

      {activeTab === 'jobs' && (
        <div className="space-y-4">
          {/* Summary count cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {summaryStats.map(({ status, count }) => {
              const meta = STATUS_META[status];
              return (
                <button
                  key={status}
                  onClick={() => setStatusFilter(statusFilter === status ? '' : status)}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    statusFilter === status
                      ? 'border-primary-500 bg-primary-500/10'
                      : 'border-white/5 bg-[#1E2A3A] hover:border-white/10'
                  }`}
                >
                  <p className="text-xs text-surface-400 uppercase tracking-wide mb-1">{meta.label}</p>
                  <p className="text-2xl font-bold text-white">{count}</p>
                </button>
              );
            })}
          </div>

          {/* Filter bar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-0 border border-white/5 rounded-lg overflow-hidden">
              {STATUS_FILTER_TABS.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setStatusFilter(value)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                    statusFilter === value
                      ? 'bg-primary-600 text-white'
                      : 'text-surface-400 hover:text-surface-200 hover:bg-white/5'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value as PublishChannel | '')}
              className="bg-[#0F1923] border border-white/10 text-surface-300 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value="">All Channels</option>
              {ALL_CHANNELS.map((ch) => (
                <option key={ch} value={ch}>{ch}</option>
              ))}
            </select>
          </div>

          {/* Jobs table */}
          <Card>
            {isLoading ? (
              <CardBody><TableSkeleton rows={5} /></CardBody>
            ) : jobs.length === 0 ? (
              <EmptyState
                icon={<Send size={28} />}
                title="No publish jobs"
                description={
                  statusFilter || channelFilter
                    ? 'No jobs match the current filters.'
                    : 'Schedule content to publish across your channels.'
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/5">
                      {['Content', 'Channel', 'Status', 'Scheduled At', 'Published At', ''].map((h) => (
                        <th key={h} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-surface-400">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {jobs.map((job) => {
                      const meta = STATUS_META[job.status];
                      const Icon = meta.icon;
                      return (
                        <tr key={job.id} className="hover:bg-white/5 transition-colors">
                          <td className="px-4 py-3 text-sm text-surface-200 font-mono max-w-[180px] truncate">
                            {job.contentId}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-white ${CHANNEL_COLORS[job.channel] ?? 'bg-surface-600'}`}
                            >
                              {job.channel}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant={meta.variant}>
                              <Icon
                                size={11}
                                className={`mr-1 inline ${job.status === 'PUBLISHING' ? 'animate-spin' : ''}`}
                              />
                              {meta.label}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm text-surface-500">
                            {job.scheduledAt ? formatDateTime(job.scheduledAt) : '—'}
                          </td>
                          <td className="px-4 py-3 text-sm text-surface-500">
                            {job.publishedAt ? formatDateTime(job.publishedAt) : '—'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              {job.status === 'FAILED' && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-primary-400"
                                  onClick={() => setRetryJob(job)}
                                >
                                  <RotateCcw size={13} className="mr-1" /> Retry
                                </Button>
                              )}
                              {(job.status === 'DRAFT' || job.status === 'SCHEDULED') && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-error-400"
                                  onClick={() => {
                                    if (confirm('Cancel this job?')) cancelJob(job.id);
                                  }}
                                >
                                  <XCircle size={13} className="mr-1" /> Cancel
                                </Button>
                              )}
                            </div>
                            {job.errorMessage && (
                              <p className="text-xs text-error-400 mt-1 max-w-[200px] truncate" title={job.errorMessage}>
                                {job.errorMessage}
                              </p>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {activeTab === 'broadcast-lists' && <BroadcastListsTab />}

      {/* Modals */}
      {showSchedule && (
        <ScheduleModal connectedChannels={connectedChannels} onClose={() => setShowSchedule(false)} />
      )}
      {retryJob && (
        <RetryModal job={retryJob} onClose={() => setRetryJob(null)} />
      )}
      {connectingChannel && (
        <ConnectChannelModal channel={connectingChannel} onClose={() => setConnectingChannel(null)} />
      )}
    </div>
  );
}
