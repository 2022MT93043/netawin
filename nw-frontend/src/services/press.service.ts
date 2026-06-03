import { apiClient, extractData } from './api';

export const pressService = {
  async listReleases(params: any = {}) {
    const res = await apiClient.get('/press/releases', { params });
    return extractData(res);
  },

  async createRelease(data: any) {
    const res = await apiClient.post('/press/releases', data);
    return extractData(res);
  },

  async getRelease(id: string) {
    const res = await apiClient.get(`/press/releases/${id}`);
    return extractData(res);
  },

  async updateRelease(id: string, data: any) {
    const res = await apiClient.put(`/press/releases/${id}`, data);
    return extractData(res);
  },

  async deleteRelease(id: string) {
    await apiClient.delete(`/press/releases/${id}`);
  },

  async publishRelease(id: string) {
    const res = await apiClient.post(`/press/releases/${id}/publish`);
    return extractData(res);
  },

  async listClippings(params: any = {}) {
    const res = await apiClient.get('/press/clippings', { params });
    return extractData(res);
  },

  async createClipping(data: any) {
    const res = await apiClient.post('/press/clippings', data);
    return extractData(res);
  },

  async deleteClipping(id: string) {
    await apiClient.delete(`/press/clippings/${id}`);
  },
};