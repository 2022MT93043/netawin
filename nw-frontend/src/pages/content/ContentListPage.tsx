import { useState } from 'react';
import { Plus, Sparkles, Send, Trash2, Edit2, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { SearchInput } from '@/components/ui/SearchInput';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { useContentList, useSubmitContentForApproval, useDeleteContent, useApproveContent } from '@/hooks/useContent';
import { usePressReleases, usePublishPressRelease } from '@/hooks/usePress';
import { usePagination } from '@/hooks/usePagination';
import { formatDate } from '@/utils/format';
import { AiGenerateModal } from '@/components/layout/AiGenerateModal';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error';

const STATUS_BADGE: Record<string, BadgeVariant> = {
  DRAFT: 'default',
  PENDING_APPROVAL: 'warning',
  APPROVED: 'success',
  REJECTED: 'error',
};

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PENDING_APPROVAL', label: 'Pending Approval' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
];

const TYPE_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'TEXT', label: 'Text' },
  { value: 'IMAGE', label: 'Image' },
  { value: 'VIDEO', label: 'Video' },
  { value: 'AUDIO', label: 'Audio' },
  { value: 'DOCUMENT', label: 'Document' },
];

const LANGUAGE_OPTIONS = [
  { value: '', label: 'All Languages' },
  { value: 'hi', label: 'Hindi' },
  { value: 'en', label: 'English' },
  { value: 'bn', label: 'Bengali' },
  { value: 'mr', label: 'Marathi' },
  { value: 'ta', label: 'Tamil' },
  { value: 'te', label: 'Telugu' },
  { value: 'gu', label: 'Gujarati' },
  { value: 'pa', label: 'Punjabi' },
];

export default function ContentListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { page, limit } = usePagination();
  const [activeTab, setActiveTab] = useState<'content' | 'templates' | 'press'>('content');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [languageFilter, setLanguageFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showAiModal, setShowAiModal] = useState(false);

  const { data, isLoading } = useContentList({
    page,
    limit,
    search: search || undefined,
    status: statusFilter || undefined,
  });

  const pressQuery = usePressReleases({ page, limit }, { enabled: activeTab === 'press' });
  const publishMutation = usePublishPressRelease();

  const submitMutation = useSubmitContentForApproval();
  const approveMutation = useApproveContent();
  const deleteMutation = useDeleteContent();

  const items = (data?.items ?? []).filter((content) => {
    if (typeFilter && content.type !== typeFilter) return false;
    if (languageFilter && content.language !== languageFilter) return false;
    if (dateFrom && new Date(content.createdAt) < new Date(dateFrom)) return false;
    if (dateTo && new Date(content.createdAt) > new Date(`${dateTo}T23:59:59`)) return false;
    return true;
  });

  const columns: Column<any>[] = [
    {
      key: 'title',
      header: 'Title',
      cell: (row) => (
        <div className="space-y-1">
          <p className="font-semibold text-white truncate">{row.title || 'Untitled'}</p>
          <p className="text-xs text-surface-500 line-clamp-1">{row.body ?? '—'}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      cell: (row) => <Badge variant="default" className="uppercase">{row.type}</Badge>,
    },
    {
      key: 'channels',
      header: 'Channel',
      cell: (row) => (
        <span className="text-sm text-surface-300">
          {row.metadata?.channels?.join(', ') || 'None'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (row) => (
        <Badge variant={STATUS_BADGE[row.status] ?? 'default'}>
          {row.status.replace(/_/g, ' ')}
        </Badge>
      ),
    },
    {
      key: 'aiGenerated',
      header: 'AI Generated',
      cell: (row) => row.aiGenerated ? <Sparkles size={16} className="text-accent-400" /> : null,
    },
    {
      key: 'createdAt',
      header: 'Created',
      cell: (row) => <span className="text-sm text-surface-300">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/dashboard/content/edit/${row.id}`)}
          >
            <Edit2 size={14} className="mr-1" /> Edit
          </Button>
          {row.status === 'DRAFT' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => submitMutation.mutate(row.id)}
              loading={submitMutation.isPending && submitMutation.variables === row.id}
            >
              <Send size={14} className="mr-1" /> Submit
            </Button>
          )}
          {user?.role === 'CAMPAIGN_MANAGER' && row.status === 'PENDING_APPROVAL' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => approveMutation.mutate({ id: row.id })}
              loading={approveMutation.isPending && approveMutation.variables?.id === row.id}
            >
              <CheckCircle size={14} className="mr-1" /> Approve
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="text-error-400 hover:text-error-300"
            onClick={() => {
              if (confirm('Delete this content piece?')) deleteMutation.mutate(row.id);
            }}
            loading={deleteMutation.isPending && deleteMutation.variables === row.id}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ];

  const pressItems = pressQuery.data?.items ?? [];

  const pressColumns: Column<any>[] = [
    {
      key: 'title',
      header: 'Title',
      cell: (row) => (
        <div className="space-y-1">
          <p className="font-semibold text-white truncate">{row.title || 'Untitled'}</p>
          <p className="text-xs text-surface-500 line-clamp-1">{row.body ?? '—'}</p>
        </div>
      ),
    },
    {
      key: 'publishedAt',
      header: 'Published',
      cell: (row) => <span className="text-sm text-surface-300">{row.publishedAt ? formatDate(row.publishedAt) : 'Draft'}</span>,
    },
    {
      key: 'isPublic',
      header: 'Visibility',
      cell: (row) => (
        <Badge variant={row.isPublic ? 'success' : 'default'}>
          {row.isPublic ? 'Public' : 'Draft'}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      cell: (row) => <span className="text-sm text-surface-300">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="flex flex-wrap justify-end gap-2">
          {user?.role === 'CAMPAIGN_MANAGER' && !row.publishedAt ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => publishMutation.mutate(row.id)}
              loading={publishMutation.isPending && publishMutation.variables === row.id}
            >
              <CheckCircle size={14} className="mr-1" /> Publish
            </Button>
          ) : (
            <Badge variant={row.isPublic ? 'success' : 'default'}>
              {row.isPublic ? 'Published' : 'Draft'}
            </Badge>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Content Studio"
        subtitle="Manage your campaign content, approvals, and AI drafts in one place."
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Content' }]}
        actions={
          <div className="flex flex-wrap gap-2">
            {activeTab === 'content' && (
              <Button variant="outline" size="sm" onClick={() => setShowAiModal(true)}>
                <Sparkles size={14} className="mr-2" /> AI Generate
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => navigate(activeTab === 'press' ? '/dashboard/press/new' : '/dashboard/content/new')}
            >
              <Plus size={14} className="mr-2" />
              {activeTab === 'press' ? 'New Press Release' : activeTab === 'templates' ? 'New Template' : 'New Content'}
            </Button>
          </div>
        }
      />

      <Tabs value={activeTab} onChange={setActiveTab} variant="underline" className="px-6 pt-2">
        <TabList>
          <Tab value="content">Content</Tab>
          <Tab value="templates">Templates</Tab>
          <Tab value="press">Press</Tab>
        </TabList>
      </Tabs>

      <TabPanel value="content">
        <Card className="bg-[#1E2A3A] border-white/5 p-4 grid gap-3 lg:grid-cols-4">
          <SearchInput onSearch={setSearch} placeholder="Search content…" className="lg:col-span-2" />
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={STATUS_OPTIONS}
            className="min-w-[12rem]"
          />
          <Select
            label="Type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            options={TYPE_OPTIONS}
            className="min-w-[12rem]"
          />
          <Select
            label="Language"
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            options={LANGUAGE_OPTIONS}
            className="min-w-[12rem]"
          />
          <Input
            label="From"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="min-w-[12rem]"
          />
          <Input
            label="To"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="min-w-[12rem]"
          />
        </Card>

        <Card className="bg-[#1E2A3A] border-white/5 overflow-x-auto">
          <div className="min-w-[980px]">
            <DataTable
              columns={columns}
              data={items}
              isLoading={isLoading}
              keyFn={(row) => row.id}
              emptyTitle="No content found"
              emptyDescription="Try changing filters or creating a new post."
            />
          </div>
        </Card>
      </TabPanel>

      <TabPanel value="templates">
        <Card className="bg-[#1E2A3A] border-white/5 p-8 text-center">
          <div className="space-y-4">
            <p className="text-lg font-semibold">Templates are coming soon.</p>
            <p className="text-sm text-surface-400">
              Use the Content tab to manage drafts and approvals today.
            </p>
          </div>
        </Card>
      </TabPanel>

      <TabPanel value="press">
        <Card className="bg-[#1E2A3A] border-white/5 overflow-x-auto">
          <div className="min-w-[980px]">
            <DataTable
              columns={pressColumns}
              data={pressItems}
              isLoading={pressQuery.isLoading}
              keyFn={(row) => row.id}
              emptyTitle="No press releases yet"
              emptyDescription="Create or publish a press release to share campaign updates."
            />
          </div>
        </Card>
      </TabPanel>

      {showAiModal && <AiGenerateModal onClose={() => setShowAiModal(false)} />}
    </div>
  );
}
