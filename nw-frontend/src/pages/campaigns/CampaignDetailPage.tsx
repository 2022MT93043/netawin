import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, FileText, Calendar, Tag, DollarSign, Trash2, Edit2 } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardBody, CardHeader } from '@/components/ui';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { TextArea } from '@/components/ui/TextArea';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { useCampaign, useArchiveCampaign, useUpdateCampaign } from '@/hooks/useCampaigns';
import { formatDate, formatCurrency } from '@/utils/format';
import { CampaignCalendar } from './CampaignCalendar';
import { CampaignTaskBoard } from './CampaignTaskBoard';
import { CampaignAnalytics } from './CampaignAnalytics';
import type { CampaignStatus } from '@/types';

const STATUS_VARIANTS: Record<
  CampaignStatus,
  'success' | 'info' | 'warning' | 'default' | 'error'
> = {
  ACTIVE: 'success',
  PLANNING: 'info',
  PAUSED: 'warning',
  COMPLETED: 'default',
  ARCHIVED: 'error',
};

type Tab = 'overview' | 'calendar' | 'tasks' | 'analytics';

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Calendar;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-brand bg-primary-50 dark:bg-primary-900/30 text-primary-500">
        <Icon size={15} />
      </div>
      <div>
        <p className="text-xs text-surface-400 uppercase tracking-wide">{label}</p>
        <p className="text-sm font-medium text-surface-800 dark:text-surface-100">{value}</p>
      </div>
    </div>
  );
}

function CampaignHeader({ campaign }: { campaign: any }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: campaign.title,
    description: campaign.description || '',
  });
  const { mutate: updateCampaign, isPending: isUpdating } = useUpdateCampaign();

  const handleSave = () => {
    updateCampaign(
      { id: campaign.id, data: editData },
      {
        onSuccess: () => {
          setIsEditing(false);
        },
      }
    );
  };

  if (isEditing) {
    return (
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-surface-800 dark:text-surface-100">Edit Campaign</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <Input
              value={editData.title}
              onChange={(e) => setEditData({ ...editData, title: e.target.value })}
              placeholder="Campaign title"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <Textarea
              value={editData.description}
              onChange={(e) => setEditData({ ...editData, description: e.target.value })}
              placeholder="Campaign description"
              rows={4}
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button variant="outline" onClick={() => setIsEditing(false)} disabled={isUpdating}>
              Cancel
            </Button>
            <Button onClick={handleSave} loading={isUpdating}>
              Save
            </Button>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <h2 className="font-semibold text-surface-800 dark:text-surface-100">Campaign Details</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsEditing(true)}
        >
          <Edit2 size={14} /> Edit
        </Button>
      </CardHeader>
      <CardBody className="space-y-4">
        {campaign.description ? (
          <p className="text-sm text-surface-600 dark:text-surface-300 leading-relaxed">
            {campaign.description}
          </p>
        ) : (
          <p className="text-sm text-surface-400 italic">No description provided.</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {campaign.startDate && (
            <InfoItem
              icon={Calendar}
              label="Start Date"
              value={formatDate(campaign.startDate)}
            />
          )}
          {campaign.endDate && (
            <InfoItem icon={Calendar} label="End Date" value={formatDate(campaign.endDate)} />
          )}
          {campaign.budget !== null && campaign.budget !== undefined && (
            <InfoItem
              icon={DollarSign}
              label="Budget"
              value={formatCurrency(campaign.budget)}
            />
          )}
          {campaign.spent && (
            <InfoItem
              icon={DollarSign}
              label="Spent"
              value={formatCurrency(campaign.spent)}
            />
          )}
          <InfoItem icon={Calendar} label="Created" value={formatDate(campaign.createdAt)} />
        </div>

        {campaign.tags && campaign.tags.length > 0 && (
          <div className="flex items-center gap-2 pt-1">
            <Tag size={14} className="text-surface-400" />
            <div className="flex flex-wrap gap-1.5">
              {campaign.tags.map((tag: string) => (
                <Badge key={tag} variant="default">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
}

function TabNav({
  activeTab,
  onTabChange,
}: {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}) {
  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'tasks', label: 'Tasks' },
    { id: 'analytics', label: 'Analytics' },
  ];

  return (
    <div className="flex border-b border-surface-200 dark:border-surface-700">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`px-4 py-3 font-medium text-sm transition-colors border-b-2 ${
            activeTab === tab.id
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-surface-600 dark:text-surface-400 hover:text-surface-800 dark:hover:text-surface-300'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const { data: campaign, isLoading, isError } = useCampaign(id!);
  const { mutate: archive, isPending: archiving } = useArchiveCampaign();

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-8 w-48 skeleton rounded-brand" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <CardSkeleton />
          </div>
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (isError || !campaign) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Campaign Not Found"
          breadcrumbs={[
            { label: 'Home', to: '/dashboard' },
            { label: 'Campaigns', to: '/campaigns' },
            { label: 'Not Found' },
          ]}
        />
        <Card>
          <EmptyState
            icon={<ArrowLeft size={28} />}
            title="Campaign not found"
            description="This campaign may have been deleted or you don't have access."
            action={
              <Button variant="outline" onClick={() => navigate('/campaigns')}>
                <ArrowLeft size={16} /> Back to Campaigns
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  function handleArchive() {
    if (!confirm('Archive this campaign? It will no longer appear in active lists.')) return;
    archive(campaign!.id, { onSuccess: () => navigate('/campaigns') });
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={campaign.title}
        breadcrumbs={[
          { label: 'Home', to: '/dashboard' },
          { label: 'Campaigns', to: '/campaigns' },
          { label: campaign.title },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Badge variant={STATUS_VARIANTS[campaign.status]}>{campaign.status}</Badge>
            <Button
              variant="danger"
              size="sm"
              loading={archiving}
              onClick={handleArchive}
              disabled={campaign.status === 'ARCHIVED'}
            >
              <Trash2 size={14} /> Archive
            </Button>
          </div>
        }
      />

      <div className="border-b border-surface-200 dark:border-surface-700">
        <TabNav activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <CampaignHeader campaign={campaign} />
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <h2 className="font-semibold text-surface-800 dark:text-surface-100">
                  Quick Actions
                </h2>
              </CardHeader>
              <CardBody className="space-y-2">
                <Link to={`/content/create?campaignId=${campaign.id}`}>
                  <Button variant="outline" className="w-full justify-start">
                    <FileText size={15} /> Add Content
                  </Button>
                </Link>
                <Link to={`/publishing?campaignId=${campaign.id}`}>
                  <Button variant="outline" className="w-full justify-start">
                    <Calendar size={15} /> Schedule Publishing
                  </Button>
                </Link>
              </CardBody>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'calendar' && <CampaignCalendar campaignId={campaign.id} />}

      {activeTab === 'tasks' && <CampaignTaskBoard campaignId={campaign.id} />}

      {activeTab === 'analytics' && <CampaignAnalytics campaign={campaign} />}
    </div>
  );
}
