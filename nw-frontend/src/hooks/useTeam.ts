import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { teamService, type ListTeamMembersQuery, type InviteMemberDto } from '@/services/team.service';
import { keys } from '@/lib/queryKeys';
import { STALE } from '@/lib/queryClient';
import type { UserRole } from '@/types';

export function useTeamMembers(params: ListTeamMembersQuery = {}) {
  return useQuery({
    queryKey: keys.team.list(params),
    queryFn: () => teamService.listTeamMembers(params),
    staleTime: STALE.MEDIUM,
  });
}

export function useInviteMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: InviteMemberDto) => teamService.inviteMember(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.team.all });
      toast.success('Invitation sent successfully!');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.error || 'Failed to send invitation';
      toast.error(message);
    },
  });
}

export function useUpdateMemberRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ memberId, role }: { memberId: string; role: UserRole }) =>
      teamService.updateMemberRole(memberId, role),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.team.all });
      toast.success('Member role updated successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.error || 'Failed to update member role';
      toast.error(message);
    },
  });
}

export function useRemoveMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => teamService.removeMember(memberId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.team.all });
      toast.success('Team member removed');
    },
    onError: () => toast.error('Failed to remove team member'),
  });
}