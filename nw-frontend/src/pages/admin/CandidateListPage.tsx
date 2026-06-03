import { Eye, Ban, Gift } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card } from '@/components/ui';
// EmptyState not used here
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Button, Modal, Input, Select, TextArea } from '@/components/ui';
import { useCandidates, useSuspendCandidate, useImpersonateCandidate, useAddCredits } from '@/hooks/useAdmin';

type Candidate = {
  id: string;
  name: string;
  electionType: string;
  planTier: string;
  status: string;
  registeredAt: string;
  kycStatus: string;
};

export default function CandidateListPage() {
  const [filters, setFilters] = useState({ plan: 'all', status: 'all', electionType: 'all' });
  const queryFilters = useMemo(
    () => ({
      plan: filters.plan !== 'all' ? filters.plan : undefined,
      status: filters.status !== 'all' ? filters.status : undefined,
      electionType: filters.electionType !== 'all' ? filters.electionType : undefined,
    }),
    [filters],
  );
  const { data: candidatesData, isLoading } = useCandidates(queryFilters);
  const { mutate: suspendCandidate } = useSuspendCandidate();
  const { mutate: impersonate } = useImpersonateCandidate();
  const { mutate: addCredits, isPending: isAddingCredits } = useAddCredits();

  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [creditsModal, setCreditsModal] = useState(false);
  const [creditsData, setCreditsData] = useState({ type: 'ai_credits' as const, amount: 0, reason: '' });

  const candidates = candidatesData?.items || [];

  const handleSuspend = (candidate: Candidate) => {
    if (confirm(`Suspend ${candidate.name}?`)) {
      suspendCandidate(candidate.id);
    }
  };

  const handleImpersonate = (id: string) => impersonate(id);
  const handleAddCredits = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setCreditsModal(true);
  };

  const handleSubmitCredits = () => {
    if (selectedCandidate && creditsData.amount > 0) {
      addCredits({ id: selectedCandidate.id, ...creditsData }, {
        onSuccess: () => {
          setCreditsModal(false);
          setCreditsData({ type: 'ai_credits', amount: 0, reason: '' });
          setSelectedCandidate(null);
        },
      });
    }
  };

  const columns: Column<Candidate>[] = [
    {
      key: 'name',
      header: 'Name',
      cell: (row) => (
        <div>
          <p className="font-semibold text-surface-900 dark:text-surface-100">{row.name}</p>
          <p className="text-xs text-surface-500">{row.id}</p>
        </div>
      ),
    },
    { key: 'electionType', header: 'Election Type', cell: (row) => <span className="text-sm text-surface-600 dark:text-surface-300">{row.electionType}</span> },
    { key: 'planTier', header: 'Plan', cell: (row) => <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-200 rounded text-xs font-semibold">{row.planTier}</span> },
    { key: 'status', header: 'Status', cell: (row) => <span className={`px-2 py-1 rounded text-xs font-semibold ${(row.status as string).toLowerCase() === 'active' ? 'bg-success/20 text-success' : (row.status as string).toLowerCase() === 'suspended' ? 'bg-error/20 text-error' : 'bg-surface-200 dark:bg-surface-700 text-surface-600 dark:text-surface-300'}`}>{row.status}</span> },
    { key: 'registeredAt', header: 'Registered', cell: (row) => <span className="text-xs text-surface-500">{new Date(row.registeredAt).toLocaleDateString()}</span> },
    { key: 'kycStatus', header: 'KYC Status', cell: (row) => <span className={`px-2 py-1 rounded text-xs font-semibold ${row.kycStatus === 'verified' ? 'bg-success/20 text-success' : row.kycStatus === 'pending' ? 'bg-accent-500/20 text-accent-500' : 'bg-error/20 text-error'}`}>{row.kycStatus}</span> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleImpersonate(row.id)} title="Impersonate"><Eye size={16} /></Button>
          <Button variant="ghost" size="sm" onClick={() => handleAddCredits(row)} title="Add Credits"><Gift size={16} /></Button>
          <Button variant="ghost" size="sm" onClick={() => handleSuspend(row)} disabled={row.status === 'suspended'} className="text-error hover:text-error/80" title="Suspend"><Ban size={16} /></Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Candidates" subtitle="Manage registered candidates" />

      <Card className="p-4 flex items-center gap-3">
          <Input placeholder="Search by name or email" className="w-1/3" />
        <Select value={filters.plan} onChange={(e) => setFilters((s) => ({ ...s, plan: e.target.value }))}>
          <option value="all">All Plans</option>
          <option value="PLAN_1">PLAN_1</option>
          <option value="PLAN_2">PLAN_2</option>
        </Select>
        <Select value={filters.status} onChange={(e) => setFilters((s) => ({ ...s, status: e.target.value }))}>
          <option value="all">All Status</option>
          <option value="active">active</option>
          <option value="suspended">suspended</option>
        </Select>
      </Card>

      <Card>
        <DataTable columns={columns} data={candidates} isLoading={isLoading} keyFn={(r) => r.id} />
      </Card>

      <Modal open={creditsModal} onClose={() => setCreditsModal(false)} title="Add Credits" footer={<div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setCreditsModal(false)}>Cancel</Button><Button loading={isAddingCredits} onClick={handleSubmitCredits}>Add</Button></div>}>
        <div className="space-y-3">
          <p className="text-sm text-surface-500">Adding credits to: {selectedCandidate?.name}</p>
          <Select value={creditsData.type} onChange={(e) => setCreditsData((s) => ({ ...s, type: e.target.value as any }))}>
            <option value="ai_credits">AI Credits</option>
            <option value="sms">SMS Credits</option>
          </Select>
          <Input type="number" value={creditsData.amount} onChange={(e) => setCreditsData((s) => ({ ...s, amount: Number((e.target as HTMLInputElement).value) }))} placeholder="Amount" />
          <TextArea value={creditsData.reason} onChange={(e) => setCreditsData((s) => ({ ...s, reason: e.target.value }))} placeholder="Reason (optional)" />
        </div>
      </Modal>
    </div>
  );
}
