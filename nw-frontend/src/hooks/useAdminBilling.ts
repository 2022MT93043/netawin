import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminBillingService } from '@/services/admin-billing.service';
import { toast } from 'sonner';

const KEYS = { all: ['admin', 'billing', 'features'] } as const;

export function useAdminPlanFeatures() {
  return useQuery({
    queryKey: KEYS.all,
    queryFn: () => adminBillingService.listFeatures(),
  });
}

export function useUpsertPlanFeature() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => adminBillingService.upsertFeature(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: ['billing', 'plan-features'] });
      toast.success('Feature updated successfully');
    },
    onError: () => toast.error('Failed to update plan feature'),
  });
}

export function useDeletePlanFeature() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminBillingService.deleteFeature(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: ['billing', 'plan-features'] });
      toast.success('Feature removed');
    },
    onError: () => toast.error('Failed to delete feature'),
  });
}