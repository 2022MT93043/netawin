import { useState } from 'react';
import { Flag, Check, X, Eye } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, Button, DataTable, type Column, Badge, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, Modal, TextArea } from '@/components/ui';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService, type ModerationItem } from '@/services/admin.service';
import { keys } from '@/lib/queryKeys';
import { STALE } from '@/lib/queryClient';
import { toast } from 'sonner';

export default function ModerationQueuePage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [selectedItem, setSelectedItem] = useState<ModerationItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: keys.admin.moderation.list({ page, limit }),
    queryFn: () => adminService.listModerationQueue({ page, limit }),
    staleTime: STALE.SHORT,
  });

  const queryClient = useQueryClient();
  const reviewMutation = useMutation({
    mutationFn: ({ id, action, reason }: { id: string; action: 'approve' | 'reject'; reason?: string }) =>
      adminService.reviewModerationItem(id, action, reason),
    onSuccess: () => {
      toast.success('Moderation item reviewed successfully.');
      queryClient.invalidateQueries({ queryKey: keys.admin.moderation.all });
      setSelectedItem(null);
      setRejectReason('');
    },
    onError: (error) => {
      toast.error(`Failed to review item: ${error.message}`);
    },
  });

  const handleApprove = (item: ModerationItem) => {
    reviewMutation.mutate({ id: item.id, action: 'approve' });
  };

  const handleReject = (item: ModerationItem) => {
    setSelectedItem(item);
  };

  const confirmReject = () => {
    if (selectedItem) {
      reviewMutation.mutate({ id: selectedItem.id, action: 'reject', reason: rejectReason });
    }
  };

  const columns: Column<ModerationItem>[] = [
    {
      key: 'candidateName',
      header: 'Candidate',
      cell: (row) => <span className="font-semibold text-white">{row.candidateName}</span>,
    },
    {
      key: 'contentType',
      header: 'Content Type',
      cell: (row) => <Badge variant="outline">{row.contentType}</Badge>,
    },
    {
      key: 'flaggedReason',
      header: 'Flagged Reason',
      cell: (row) => <Badge variant="destructive">{row.flaggedReason}</Badge>,
    },
    {
      key: 'preview',
      header: 'Preview',
      cell: (row) => (
        <div className="max-w-[300px] truncate text-surface-400">
          {row.preview}
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created At',
      cell: (row) => new Date(row.createdAt).toLocaleString(),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="flex gap-2">
          <Button variant="success" size="sm" onClick={() => handleApprove(row)} loading={reviewMutation.isPending}>
            <Check size={16} />
          </Button>
          <Button variant="destructive" size="sm" onClick={() => handleReject(row)}>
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
        subtitle="Review and manage AI-generated content flagged by guardrails."
        icon={Flag}
      />

      <Card className="bg-surface-900 border-white/5 p-4">
        <DataTable
          columns={columns}
          data={data?.items || []}
          isLoading={isLoading}
          keyFn={(r) => r.id}
          pagination={{
            page,
            limit,
            total: data?.meta.total || 0,
            onPageChange: setPage,
            onLimitChange: setLimit,
          }}
        />
      </Card>

      <Modal
        open={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title="Reject Content"
        description="Provide a reason for rejecting this content. This will be visible to the candidate."
        className="bg-surface-900"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSelectedItem(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmReject} loading={reviewMutation.isPending}>Reject Content</Button>
          </div>
        }
      >
        <TextArea
          placeholder="Reason for rejection (e.g., 'Violates hate speech policy', 'Contains unverified claims')"
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          rows={5}
        />
      </Modal>
    </div>
  );
}