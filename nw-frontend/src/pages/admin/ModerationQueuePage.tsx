import { Flag, Check, X } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, DataTable, type Column, Button, Modal, TextArea } from '@/components/ui';
import { EmptyState } from '@/components/common/EmptyState';
import { useModerationQueue, useReviewModerationItem } from '@/hooks/useAdmin';
import type { ModerationItem } from '@/services/admin.service';

export default function ModerationQueuePage() {
  const { data: queueData, isLoading } = useModerationQueue();
  const { mutate: reviewItem, isPending: isReviewing } = useReviewModerationItem();

  // filters (planned) - not used yet
  const [selectedItem, setSelectedItem] = useState<ModerationItem | null>(null);
  const [action, setAction] = useState<'approve' | 'reject'>('approve');
  const [rejectionReason, setRejectionReason] = useState('');
  const [reviewModal, setReviewModal] = useState(false);

  const items = queueData?.items || [];

  const handleReview = (item: ModerationItem, reviewAction: 'approve' | 'reject') => {
    setSelectedItem(item);
    setAction(reviewAction);
    if (reviewAction === 'reject') {
      setReviewModal(true);
    } else {
      reviewItem({ id: item.id, action: 'approve' });
    }
  };

  const handleSubmitReview = () => {
    if (selectedItem) {
      reviewItem(
        {
          id: selectedItem.id,
          action,
          reason: action === 'reject' ? rejectionReason : undefined,
        },
        {
          onSuccess: () => {
            setReviewModal(false);
            setRejectionReason('');
            setSelectedItem(null);
          },
        }
      );
    }
  };

  const columns: Column<ModerationItem>[] = [
    {
      key: 'candidateName',
      header: 'Candidate',
      cell: (row) => (
        <div>
          <p className="font-semibold text-surface-900 dark:text-surface-100">{row.candidateName}</p>
          <p className="text-xs text-surface-500">{row.candidateId}</p>
        </div>
      ),
    },
    {
      key: 'contentType',
      header: 'Content Type',
      cell: (row) => (
        <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-200 rounded text-xs font-semibold">
          {row.contentType}
        </span>
      ),
    },
    {
      key: 'flaggedReason',
      header: 'Flagged Reason',
      cell: (row) => (
        <span className="text-sm text-surface-600 dark:text-surface-300">{row.flaggedReason}</span>
      ),
    },
    {
      key: 'preview',
      header: 'Preview',
      cell: (row) => (
        <div className="max-w-xs">
          {row.preview.startsWith('http') ? (
            <img src={row.preview} alt="preview" className="w-16 h-16 object-cover rounded" />
          ) : (
            <p className="text-xs text-surface-500 truncate">{row.preview}</p>
          )}
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Flagged',
      cell: (row) => (
        <span className="text-xs text-surface-500">{new Date(row.createdAt).toLocaleDateString()}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleReview(row, 'approve')}
            className="text-success hover:text-success/80"
            title="Approve"
          >
            <Check size={16} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleReview(row, 'reject')}
            className="text-error hover:text-error/80"
            title="Reject"
          >
            <X size={16} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Moderation Queue"
        subtitle="Review flagged content and user-reported items"
        breadcrumbs={[
          { label: 'Home', to: '/dashboard' },
          { label: 'Admin', to: '/dashboard/admin' },
          { label: 'Moderation' },
        ]}
      />

      {/* Moderation Queue Table */}
      <Card>
        {items.length === 0 ? (
          <EmptyState
            icon={<Flag size={28} />}
            title="Queue is clear"
            description="No content is pending moderation review."
          />
        ) : (
          <DataTable
            columns={columns}
            data={items}
            keyFn={(r) => r.id}
            isLoading={isLoading}
            stickyHeader
          />
        )}
      </Card>

      {/* Rejection Reason Modal */}
      <Modal
        open={reviewModal}
        onClose={() => setReviewModal(false)}
        title="Reject Content"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setReviewModal(false)}>Cancel</Button>
            <Button loading={isReviewing} onClick={handleSubmitReview} variant="danger">Reject</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <TextArea
            label="Rejection Reason (Optional)"
            placeholder="Explain why this content is being rejected..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={4}
          />
        </div>
      </Modal>
    </div>
  );
}
