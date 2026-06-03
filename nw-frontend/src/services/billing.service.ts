import { apiClient, extractData, type PagedResponse } from './api';
import type { PlanTier } from '@/types';

export interface Plan {
  name: string;
  priceMonthly: number;
  tier: PlanTier;
  features: string[];
  description: string;
  isPopular?: boolean;
}

export interface Invoice {
  id: string;
  number: string;
  amountPaid: number;
  status: string;
  createdAt: string;
  invoiceId?: string;
}

export const billingService = {
  async getSubscription() {
    const res = await apiClient.get('/billing/subscription');
    return extractData(res);
  },

  async getAiCreditStatus() {
    const res = await apiClient.get('/billing/ai-credits');
    return extractData(res);
  },

  async getAiCreditLogs(params: { page: number; model?: string; generationType?: string }) {
    const res = await apiClient.get('/billing/ai-logs', { params });
    return extractData(res);
  },

  async getPurchasedAddOns(page: number): Promise<PagedResponse<any>> {
    const res = await apiClient.get('/billing/addons', { params: { page } });
    return extractData(res);
  },

  async getInvoices(page: number): Promise<PagedResponse<Invoice>> {
    const res = await apiClient.get('/billing/invoices', { params: { page } });
    return extractData(res);
  },

  async purchaseAddon(data: { type: string; quantity: number }) {
    const res = await apiClient.post('/billing/addons/order', data);
    return extractData(res);
  },

  async verifyAddonPayment(data: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    type: string;
    quantity: number;
  }) {
    const res = await apiClient.post('/billing/addons/verify', data);
    return extractData(res);
  },

  async downloadInvoice(invoiceId: string): Promise<Blob> {
    const response = await apiClient.get(`/billing/invoices/${invoiceId}/download`, {
      responseType: 'blob',
    });
    return response.data as Blob;
  },

  async createUpgradeOrder(planTier: PlanTier) {
    const res = await apiClient.post('/billing/subscription/order', { planTier });
    return extractData(res);
  },

  async verifyUpgrade(data: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    planTier: PlanTier;
  }) {
    const res = await apiClient.post('/billing/subscription/verify', data);
    return extractData(res);
  },

  async getPlans(): Promise<Plan[]> {
    const res = await apiClient.get('/billing/plans');
    return extractData(res);
  },

  async getPlanFeatures() {
    const res = await apiClient.get('/billing/plan-features');
    return extractData(res);
  },

  async cancelSubscription(id: string, reason: string) {
    const res = await apiClient.post(`/billing/subscriptions/${id}/cancel`, { reason });
    return extractData(res);
  },

  async getTeamMembers() {
    const res = await apiClient.get('/team/members');
    return extractData(res);
  },

  async updateMemberRole(userId: string, role: string) {
    const res = await apiClient.put(`/team/members/${userId}/role`, { role });
    return extractData(res);
  },
};