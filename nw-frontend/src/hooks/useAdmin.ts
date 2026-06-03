import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/services/admin.service';
import { toast } from 'sonner';

const KEYS = {
  stats: ['admin', 'stats'] as const,
  candidates: ['admin', 'candidates'] as const,
  moderationQueue: ['admin', 'moderation-queue'] as const,
  featureFlags: ['admin', 'feature-flags'] as const,
  atRiskAreas: ['admin', 'at-risk-areas'] as const,
} as const;

export function useAdminStats() {
  return useQuery({
    queryKey: KEYS.stats,
    queryFn: () => adminService.getPlatformStats(),
    staleTime: 30000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCandidates(filters?: any) {
  return useQuery({
    queryKey: [...KEYS.candidates, filters],
    queryFn: () => adminService.listCandidates(filters),
    staleTime: 30000,
    gcTime: 5 * 60 * 1000,
  });
}

export function useSuspendCandidate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.suspendCandidate(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.candidates });
      toast.success('Candidate suspended');
    },
    onError: () => toast.error('Failed to suspend candidate'),
  });
}

export function useImpersonateCandidate() {
  return useMutation({
    mutationFn: (id: string) => adminService.impersonateCandidate(id),
    onSuccess: (data) => {
      // Store the impersonation token
      localStorage.setItem('impersonate_token', data.token);
      localStorage.setItem('impersonate_expires', data.expiresAt);
      toast.success('Impersonation token generated');
    },
    onError: () => toast.error('Failed to generate impersonation token'),
  });
}

export function useAddCredits() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; type: 'ai_credits' | 'sms'; amount: number; reason: string }) =>
      adminService.addCredits(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.candidates });
      toast.success('Credits added successfully');
    },
    onError: () => toast.error('Failed to add credits'),
  });
}

export function useModerationQueue(filters?: any) {
  return useQuery({
    queryKey: [...KEYS.moderationQueue, filters],
    queryFn: () => adminService.listModerationQueue(filters),
    staleTime: 10000, // 10 seconds
    gcTime: 5 * 60 * 1000,
  });
}

export function useReviewModerationItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action, reason }: { id: string; action: 'approve' | 'reject'; reason?: string }) =>
      adminService.reviewModerationItem(id, action, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.moderationQueue });
      toast.success('Moderation item reviewed');
    },
    onError: () => toast.error('Failed to review moderation item'),
  });
}

export function useFeatureFlags() {
  return useQuery({
    queryKey: KEYS.featureFlags,
    queryFn: () => adminService.listFeatureFlags(),
    staleTime: 30000,
    gcTime: 5 * 60 * 1000,
  });
}

export function useUpdateFeatureFlag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ key, value }: { key: string; value: boolean }) =>
      adminService.updateFeatureFlag(key, value),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.featureFlags });
      toast.success('Feature flag updated');
    },
    onError: () => toast.error('Failed to update feature flag'),
  });
}

export function useAtRiskAreas() {
  return useQuery({
    queryKey: KEYS.atRiskAreas,
    queryFn: () => adminService.getAtRiskAreas(),
    staleTime: 60000, // 1 minute
    gcTime: 5 * 60 * 1000,
  });
}
