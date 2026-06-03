import { useState } from 'react';
import { Plus, User, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, DataTable, Button, Badge, Select, ConfirmModal } from '@/components/ui';
import { useTeamMembers, useUpdateMemberRole, useRemoveMember } from '@/hooks/useTeam';
import { usePagination } from '@/hooks/usePagination';
import { SearchInput } from '@/components/common/SearchInput';
import { InviteMemberModal } from '@/components/settings/InviteMemberModal';
import { formatDate } from '@/utils/format';
import type { Column } from '@/components/ui/DataTable';
import type { UserRole } from '@/types';
import type { TeamMember } from '@/services/team.service';
import { useAuth } from '@/hooks';

const USER_ROLES: { value: UserRole; label: string }[] = [
  { value: 'CAMPAIGN_MANAGER', label: 'Campaign Manager' },
  { value: 'FIELD_AGENT', label: 'Field Agent' },
  { value: 'VIEWER', label: 'Viewer' },
];

export default function TeamSettingsPage() {
  const { user } = useAuth();
  const { page, limit } = usePagination();
  const [search, setSearch] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<TeamMember | null>(null);

  const { data, isLoading } = useTeamMembers({ page, limit, search });
  const { mutate: updateRole, isPending: isUpdatingRole } = useUpdateMemberRole();
  const { mutate: removeMember, isPending: isRemovingMember } = useRemoveMember();

  const handleRoleChange = (memberId: string, newRole: UserRole) => {
    updateRole({ memberId, role: newRole });
  };

  const handleRemoveMember = () => {
    if (memberToRemove) {
      removeMember(memberToRemove.id, {
        onSuccess: () => setMemberToRemove(null),
      });
    }
  };

  const columns: Column<TeamMember>[] = [
    {
      key: 'fullName',
      header: 'Member',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <User size={18} className="text-surface-400" />
          <div className="flex flex-col">
            <span className="font-semibold text-white">{row.fullName}</span>
            <span className="text-xs text-surface-400">{row.email}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      cell: (row) => (
        <Select
          value={row.role}
          onChange={(e) => handleRoleChange(row.id, e.target.value as UserRole)}
          options={USER_ROLES}
          disabled={isUpdatingRole || row.id === user?.id || row.role === 'CANDIDATE'}
          className="w-40"
        />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (row) => (
        <Badge variant={row.isActive ? 'success' : 'default'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'lastLoginAt',
      header: 'Last Login',
      cell: (row) => (
        <span className="text-sm text-surface-400">{row.lastLoginAt ? formatDate(row.lastLoginAt) : 'Never'}</span>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setMemberToRemove(row)}
          disabled={row.id === user?.id || row.role === 'CANDIDATE'}
          className="text-error hover:bg-error/10"
        >
          <Trash2 size={14} /> Remove
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Team Management"
        subtitle="Invite and manage your campaign staff and volunteers."
        breadcrumbs={[{ label: 'Settings', to: '/dashboard/settings' }, { label: 'Team' }]}
        actions={
          <Button size="sm" onClick={() => setShowInviteModal(true)}>
            <Plus size={16} className="mr-2" /> Invite Member
          </Button>
        }
      />

      <Card className="bg-[#1E2A3A] border-white/5 p-4 flex flex-wrap gap-4 items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Search members..." className="w-full sm:w-80" />
      </Card>

      <Card className="bg-[#1E2A3A] border-white/5 overflow-hidden shadow-card">
        <DataTable
          columns={columns}
          data={data?.items || []}
          isLoading={isLoading}
          keyFn={(row) => row.id}
          emptyTitle="No team members found"
          emptyDescription="Invite your first team member to get started."
        />
      </Card>

      {showInviteModal && <InviteMemberModal onClose={() => setShowInviteModal(false)} />}

      <ConfirmModal
        open={!!memberToRemove}
        onClose={() => setMemberToRemove(null)}
        onConfirm={handleRemoveMember}
        title={`Remove ${memberToRemove?.fullName}?`}
        message="This will deactivate their account and they will no longer have access to the platform. This action cannot be undone."
        confirmLabel="Remove Member"
        loading={isRemovingMember}
        variant="danger"
      />
    </div>
  );
}