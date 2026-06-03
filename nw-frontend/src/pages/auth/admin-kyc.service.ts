import { apiClient, extractData } from './api';

export const adminKycService = {
  async listRequests(params: any = {}) {
    const res = await apiClient.get('/admin/kyc', { params });
    return extractData(res);
  },

  async uploadDocument(userId: string, data: { url: string, name: string, mimeType: string, sizeBytes: number }) {
    const res = await apiClient.post(`/admin/kyc/${userId}/documents`, data);
    return extractData(res);
  },

  async updateStatus(userId: string, data: { status: string; reason?: string }) {
    const res = await apiClient.patch(`/admin/kyc/${userId}`, data);
    return extractData(res);
  },
};