import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { billingService, type Plan, type Invoice } from '@/services/billing.service';
import { keys } from '@/lib/queryKeys';
import { STALE } from '@/lib/queryClient';
import type { PlanTier } from '@/types';

export function useSubscription() {
  return useQuery({
    queryKey: keys.billing.subscription(),
    queryFn: () => billingService.getSubscription(),
    staleTime: STALE.MEDIUM,
  });
}

export function useAiCreditStatus() {
  return useQuery({
    queryKey: keys.billing.aiCredits(),
    queryFn: () => billingService.getAiCreditStatus(),
    staleTime: STALE.SHORT,
  });
}

export function usePlans() {
  return useQuery<Plan[]>({
    queryKey: keys.billing.plans(),
    queryFn: () => billingService.getPlans(),
    staleTime: STALE.LONG,
  });
}

export function usePlanFeatures() {
  return useQuery({
    queryKey: ['billing', 'plan-features'],
    queryFn: () => billingService.getPlanFeatures(),
    staleTime: STALE.LONG,
  });
}

export function useInvoices(page = 1) {
  return useQuery({
    queryKey: keys.billing.invoices(page),
    queryFn: () => billingService.getInvoices(page),
    staleTime: STALE.MEDIUM,
  });
}

export function useAiCreditLogs(
  params: { page?: number; model?: string; generationType?: string } = {},
) {
  const { page = 1, model, generationType } = params;
  return useQuery({
    queryKey: ['billing', 'ai-logs', page, model, generationType],
    queryFn: () => billingService.getAiCreditLogs({ page, model, generationType }),
    staleTime: STALE.SHORT,
  });
}

export function usePurchasedAddOns(page = 1) {
  return useQuery({
    queryKey: ['billing', 'addons', page],
    queryFn: () => billingService.getPurchasedAddOns(page),
    staleTime: STALE.MEDIUM,
  });
}

export function usePurchaseAddon() {
  return useMutation({
    mutationFn: (data: { type: string; quantity: number }) => billingService.purchaseAddon(data),
    onError: () => toast.error('Failed to initialize purchase'),
  });
}

export function useVerifyAddonPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
      type: string;
      quantity: number;
    }) => billingService.verifyAddonPayment(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.billing.aiCredits() });
      qc.invalidateQueries({ queryKey: ['billing', 'addons'] });
      toast.success('Add-on activated successfully!');
    },
    onError: (err: any) => {
      const message = err?.response?.data?.error || 'Payment verification failed';
      toast.error(message);
    },
  });
}

export function useCreateUpgradeOrder() {
  return useMutation({
    mutationFn: (planTier: PlanTier) => billingService.createUpgradeOrder(planTier),
    onError: () => toast.error('Failed to initialize upgrade'),
  });
}

export function useVerifyUpgrade() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
      planTier: PlanTier;
    }) => billingService.verifyUpgrade(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.billing.subscription() });
      toast.success('Plan upgraded successfully!');
    },
    onError: (err: any) => {
      const message = err?.response?.data?.error || 'Upgrade verification failed';
      toast.error(message);
    },
  });
}

export function useCancelSubscription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      billingService.cancelSubscription(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.billing.subscription() });
      toast.success('Subscription cancelled');
    },
    onError: () => toast.error('Failed to cancel subscription'),
  });
}

export function useTeamMembers() {
  return useQuery({
    queryKey: keys.team.list({}),
    queryFn: () => billingService.getTeamMembers(),
    staleTime: STALE.MEDIUM,
  });
}

export function useUpdateMemberRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      billingService.updateMemberRole(userId, role),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.team.all });
      toast.success('Member role updated');
    },
    onError: () => toast.error('Failed to update member role'),
  });
}
