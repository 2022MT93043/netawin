import { apiClient, extractData } from './api';
import type { PaginationMeta } from '@/types';

export const contentService = {
  async list(params: any = {}): Promise<{ items: any[]; meta: PaginationMeta }> {
    const res = await apiClient.get('/content', { params });
    return extractData(res);
  },

  async getById(id: string) {
    const res = await apiClient.get(`/content/${id}`);
    return extractData(res);
  },

  async review(id: string, action: 'APPROVE' | 'REJECT', comment?: string) {
    const res = await apiClient.post(`/content/${id}/review`, { action, comment });
    return extractData(res);
  },

  async reviewContent(id: string, action: 'approve' | 'reject', comment?: string) {
    return this.review(id, action === 'approve' ? 'APPROVE' : 'REJECT', comment);
  },

  async create(data: any) {
    const res = await apiClient.post('/content', data);
    return extractData(res);
  },

  async update(id: string, data: any) {
    const res = await apiClient.put(`/content/${id}`, data);
    return extractData(res);
  },

  async submitForApproval(id: string) {
    const res = await apiClient.post(`/content/${id}/submit`);
    return extractData(res);
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/content/${id}`);
  },

  async generateAiContent(data: any) {
    const res = await apiClient.post('/ai/generate', data);
    return extractData(res);
  },
};