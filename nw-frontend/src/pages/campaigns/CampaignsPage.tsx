import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Megaphone, Calendar, Tag } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { Pagination } from '@/components/common/Pagination';
import { Card, CardBody } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { TextArea } from '@/components/ui/TextArea';
import { Modal } from '@/components/ui/Modal';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { useCampaigns, useCreateCampaign } from '@/hooks/useCampaigns';
import { formatDate } from '@/utils/format';
import type { Campaign, CampaignStatus } from '@/types';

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

const createSchema = z.object({
  title: z.string().min(1, 'Title is required').max(120),
  description: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  budget: z.coerce.number().min(0).optional(),
});
type CreateForm = z.infer<typeof createSchema>;

function CampaignCard({ campaign }: { campaign: Campaign }) {
  return (
    <Card hover className="h-full">
      <CardBody className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-surface-800 dark:text-surface-100 leading-snug line-clamp-2">
            {campaign.title}
          </h3>
          <Badge variant={STATUS_VARIANTS[campaign.status]} className="flex-shrink-0">
            {campaign.status}
          </Badge>
        </div>

        {campaign.description && (
          <p className="text-sm text-surface-500 line-clamp-2">{campaign.description}</p>
        )}

        <div className="flex flex-wrap gap-3 pt-1 text-xs text-surface-400">
          {campaign.startDate && (
            <span className="flex items-center gap-1">
              <Calendar size={12} />
              {formatDate(campaign.startDate)}
              {campaign.endDate && <> – {formatDate(campaign.endDate)}</>}
            </span>
          )}
          {campaign.tags.length > 0 && (
            <span className="flex items-center gap-1">
              <Tag size={12} />
              {campaign.tags.slice(0, 2).join(', ')}
              {campaign.tags.length > 2 && ` +${campaign.tags.length - 2}`}
            </span>
          )}
        </div>

        <div className="pt-3 flex items-center justify-end gap-2">
          <Link to={`/dashboard/campaigns/${campaign.id}`}>
            <Button size="sm" variant="outline">
              View
            </Button>
          </Link>
        </div>
      </CardBody>
    </Card>
  );
}

function CreateModal({ onClose }: { onClose: () => void }) {
  const { mutate: create, isPending } = useCreateCampaign();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateForm>({
    resolver: zodResolver(createSchema),
  });

  function onSubmit(data: CreateForm) {
    create(data, { onSuccess: onClose });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="New Campaign"
      size="md"
      footer={
        <>
          <Button variant="outline" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button form="create-campaign-form" loading={isPending} type="submit">
            Create
          </Button>
        </>
      }
    >
      <form id="create-campaign-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Title *" error={errors.title?.message} {...register('title')} />
        <TextArea
          label="Description"
          rows={3}
          placeholder="Campaign objective…"
          {...register('description')}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Start Date" type="date" {...register('startDate')} />
          <Input label="End Date" type="date" {...register('endDate')} />
        </div>
        <Input label="Budget (₹)" type="number" min={0} placeholder="0" {...register('budget')} />
      </form>
    </Modal>
  );
}

export default function CampaignsPage() {
  const [page, setPage] = useState(1);
  const [showCreate, setCreate] = useState(false);
  const { data, isLoading, isError } = useCampaigns({ page });

  const campaigns = data?.items ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Campaigns"
        subtitle="Manage your election campaigns"
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Campaigns' }]}
        actions={
          <Button onClick={() => setCreate(true)}>
            <Plus size={16} />
            New Campaign
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <Card>
          <CardBody>
            <p className="text-error text-sm">Failed to load campaigns. Please try again.</p>
          </CardBody>
        </Card>
      ) : campaigns.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Megaphone size={28} />}
            title="No campaigns yet"
            description="Create your first campaign to start managing your election outreach."
            action={
              <Button onClick={() => setCreate(true)}>
                <Plus size={16} /> New Campaign
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {campaigns.map((c) => (
              <CampaignCard key={c.id} campaign={c} />
            ))}
          </div>
          {meta && <Pagination meta={meta} onPageChange={setPage} />}
        </>
      )}

      {showCreate && <CreateModal onClose={() => setCreate(false)} />}
    </div>
  );
}
