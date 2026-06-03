import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminKycService } from '@/services/admin-kyc.service';
import { toast } from 'sonner';

export function useAdminKycRequests(params: any = {}) {
  return useQuery({
    queryKey: ['admin', 'kyc', params],
    queryFn: () => adminKycService.listRequests(params),
  });
}

export function useAdminKycDocuments(userId: string | null) {
  return useQuery({
    queryKey: ['admin', 'kyc', 'documents', userId],
    queryFn: () => adminKycService.getDocuments(userId!),
    enabled: !!userId,
  });
}

export function useUploadKycDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: any }) => adminKycService.uploadDocument(userId, data),
    onSuccess: (_, { userId }) => {
      qc.invalidateQueries({ queryKey: ['admin', 'kyc', 'documents', userId] });
      toast.success('KYC document registered');
    },
    onError: () => toast.error('Failed to register document'),
  });
}

export function useUpdateKycStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, ...data }: { userId: string; status: string; reason?: string }) =>
      adminKycService.updateStatus(userId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'kyc'] });
      toast.success('KYC status updated');
    },
    onError: () => toast.error('Failed to update status'),
  });
}