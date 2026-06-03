import { useQuery, useMutation } from '@tanstack/react-query';
import { STALE } from '@/lib/queryClient';
import { keys } from '@/lib/queryKeys';

interface KycRequest {
  id: string;
  userId: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

interface KycDocuments {
  digioDocs?: {
    actions: any[];
  };
  manualDocs: any[];
}

export function useAdminKycRequests(params: { page: number; limit: number; search?: string; status?: string }) {
  return useQuery({
    queryKey: keys.admin.kyc().list(params),
    queryFn: async () => ({
      data: [],
      total: 0,
      page: params.page,
      limit: params.limit,
    }),
    staleTime: STALE.MEDIUM,
  });
}

export function useUpdateKycStatus() {
  return useMutation({
    mutationFn: async (data: { userId: string; status: string; reason?: string }) => {
      return { success: true };
    },
  });
}

export function useAdminKycDocuments(userId: string | null) {
  return useQuery({
    queryKey: userId ? keys.admin.kyc().documents(userId) : ['kyc-documents-disabled'],
    queryFn: async (): Promise<KycDocuments> => ({
      digioDocs: { actions: [] },
      manualDocs: [],
    }),
    enabled: Boolean(userId),
    staleTime: STALE.MEDIUM,
  });
}

export function useUploadKycDocument() {
  return useMutation({
    mutationFn: async (data: FormData) => {
      return { success: true, url: '' };
    },
  });
}
