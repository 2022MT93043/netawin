import { apiClient, extractData } from './api';

export interface AdminPlanFeature {
  id: string;
  label: string;
  category?: string;
  description?: string;
  sortOrder: number;
  values: Array<{ planTier: string; value: string }>;
}

export const adminBillingService = {
  async listFeatures(): Promise<AdminPlanFeature[]> {
    const res = await apiClient.get('/admin/billing/features');
    return extractData(res);
  },

  async upsertFeature(data: any) {
    const res = await apiClient.post('/admin/billing/features', data);
    return extractData(res);
  },

  async deleteFeature(id: string) {
    await apiClient.delete(`/admin/billing/features/${id}`);
  },

  async reorderFeatures(featureOrders: { id: string; sortOrder: number }[]) {
    const res = await apiClient.patch('/admin/billing/features/reorder', featureOrders);
    return extractData(res);
  },
};