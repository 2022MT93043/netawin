import { apiClient, extractData } from './api';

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

export const adminKycService = {
  async getKycRequests(params: { page: number; limit: number; search?: string; status?: string }) {
    const res = await apiClient.get('/admin/kyc-requests', { params });
    return extractData(res);
  },

  async updateKycStatus(userId: string, status: string, reason?: string) {
    const res = await apiClient.post(`/admin/kyc/${userId}/status`, { status, reason });
    return extractData(res);
  },

  async getKycDocuments(userId: string) {
    const res = await apiClient.get(`/admin/kyc/${userId}/documents`);
    return extractData(res);
  },

  async uploadKycDocument(userId: string, formData: FormData) {
    const res = await apiClient.post(`/admin/kyc/${userId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return extractData(res);
  },
};
