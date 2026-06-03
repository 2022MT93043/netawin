import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  voterService,
  type CreateVoterDto,
  type UpdateVoterDto,
  type VoterListQuery,
  type ImportVoterRow,
} from '@/services/voter.service';
import type { Voter } from '@/types';
import { keys } from '@/lib/queryKeys';
import { STALE } from '@/lib/queryClient';

export function useVoters(params: VoterListQuery = {}) {
  return useQuery({
    queryKey: keys.voters.list(params),
    queryFn: () => voterService.list(params),
    staleTime: STALE.MEDIUM,
  });
}

export function useVoter(id: string) {
  return useQuery({
    queryKey: keys.voters.detail(id),
    queryFn: () => voterService.getById(id),
    enabled: Boolean(id),
  });
}

export function useCreateVoter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateVoterDto) => voterService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.voters.all });
      toast.success('Voter added');
    },
    onError: () => toast.error('Failed to add voter'),
  });
}

export function useUpdateVoter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateVoterDto }) =>
      voterService.update(id, data),
    onMutate: async ({ id, data }) => {
      await qc.cancelQueries({ queryKey: keys.voters.detail(id) });
      const previous = qc.getQueryData<Voter>(keys.voters.detail(id));
      qc.setQueryData<Voter>(keys.voters.detail(id), (old) =>
        old ? { ...old, ...data } : old,
      );
      return { previous };
    },
    onError: (_err, { id }, context) => {
      if (context?.previous) {
        qc.setQueryData(keys.voters.detail(id), context.previous);
      }
      toast.error('Failed to update voter');
    },
    onSuccess: () => toast.success('Voter updated'),
    onSettled: (_result, _err, { id }) => {
      qc.invalidateQueries({ queryKey: keys.voters.all });
      qc.invalidateQueries({ queryKey: keys.voters.detail(id) });
    },
  });
}

export function useDeleteVoter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => voterService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.voters.all });
      toast.success('Voter removed');
    },
    onError: () => toast.error('Failed to remove voter'),
  });
}

export function useBulkImportVoters() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (voters: ImportVoterRow[] | File) => voterService.bulkImport(voters),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.voters.all });
    },
  });
}

export function useBulkUpdateVoters() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      ids,
      update,
    }: {
      ids: string[];
      update: { supportStatus?: string; agentId?: string | null };
    }) => voterService.bulkUpdate(ids, update),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.voters.all });
      toast.success('Voters updated successfully');
    },
    onError: () => toast.error('Failed to update voters'),
  });
}

export function useBulkDeleteVoters() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => voterService.bulkDelete(ids),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: keys.voters.all });
      toast.success(`Removed ${result.deleted} voters`);
    },
    onError: () => toast.error('Failed to remove voters'),
  });
}

export function useExportVoters(params: Omit<VoterListQuery, 'page' | 'limit'> = {}) {
  return useQuery({
    queryKey: keys.voters.export(params),
    queryFn: () => voterService.exportCsv(params),
    enabled: false,
    staleTime: 0,
    meta: { silentError: true },
  });
}

export function useVoterImportStatus(jobId: string | null) {
  return useQuery({
    queryKey: ['voter-import', jobId],
    queryFn: () => (jobId ? voterService.getImportStatus(jobId) : Promise.resolve(null)),
    enabled: Boolean(jobId),
    refetchInterval: 2000,
    staleTime: 0,
  });
}
