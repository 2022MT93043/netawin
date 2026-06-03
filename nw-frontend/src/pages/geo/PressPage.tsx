import { useNavigate } from 'react-router-dom';
import { Newspaper, Plus, CheckCircle } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card } from '@/components/ui';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { useAuth } from '@/hooks/useAuth';
import { usePagination } from '@/hooks/usePagination';
import { usePressReleases, usePublishPressRelease } from '@/hooks/usePress';
import { formatDate } from '@/utils/format';

export default function PressPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { page, limit } = usePagination();
  const pressQuery = usePressReleases({ page, limit });
  const publishMutation = usePublishPressRelease();

  const pressItems = pressQuery.data?.items ?? [];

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
        title="Press Releases"
        subtitle="Draft, manage, and distribute press releases"
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Press' }]}
        actions={
          <Button size="sm" onClick={() => navigate('/dashboard/press/new')}>
            <Plus size={16} className="mr-2" /> New Release
          </Button>
        }
      />

      <Card className="bg-[#1E2A3A] border-white/5 overflow-x-auto">
        <div className="min-w-[980px]">
          <DataTable
            columns={columns}
            data={pressItems}
            isLoading={pressQuery.isLoading}
            keyFn={(row) => row.id}
            emptyTitle="No press releases yet"
            emptyDescription="Create your first press release to share campaign milestones with the media."
          />
        </div>
      </Card>
    </div>
  );
}
