import { apiClient, extractData } from './api';
import type { PaginationMeta, CampaignStatus, CalendarEventType, AgentTask } from '@/types';

export interface Campaign {
  id: string;
  title: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  status: CampaignStatus;
  budget?: number;
  spent?: number;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  campaignId: string;
  type: CalendarEventType;
  title: string;
  description?: string;
  date: string;
  endDate?: string;
  venue?: string;
  crowdEstimate?: number;
  assignedUserIds?: string[];
  createdAt: string;
}

export type CampaignListQuery = Record<string, any>;

export const campaignService = {
  async list(params: any = {}): Promise<{ items: Campaign[]; meta: PaginationMeta }> {
    const res = await apiClient.get('/campaigns', { params });
    return extractData(res);
  },

  async get(id: string): Promise<Campaign> {
    const res = await apiClient.get(`/campaigns/${id}`);
    return extractData(res);
  },

  async getById(id: string): Promise<Campaign> {
    return this.get(id);
  },

  async create(data: any): Promise<Campaign> {
    const res = await apiClient.post('/campaigns', data);
    return extractData(res);
  },

  async update(id: string, data: any): Promise<Campaign> {
    const res = await apiClient.put(`/campaigns/${id}`, data);
    return extractData(res);
  },

  async archive(id: string): Promise<Campaign> {
    const res = await apiClient.patch(`/campaigns/${id}/archive`);
    return extractData(res);
  },

  async listEvents(campaignId: string, params: { month?: number; year?: number } = {}): Promise<CalendarEvent[]> {
    const res = await apiClient.get(`/campaigns/${campaignId}/events`, { params });
    return extractData(res);
  },

  async createEvent(campaignId: string, data: any): Promise<CalendarEvent> {
    const res = await apiClient.post(`/campaigns/${campaignId}/events`, data);
    return extractData(res);
  },

  async updateEvent(campaignId: string, eventId: string, data: any): Promise<CalendarEvent> {
    const res = await apiClient.put(`/campaigns/${campaignId}/events/${eventId}`, data);
    return extractData(res);
  },

  async deleteEvent(campaignId: string, eventId: string): Promise<void> {
    await apiClient.delete(`/campaigns/${campaignId}/events/${eventId}`);
  },

  async listTasks(campaignId: string, params: any = {}): Promise<{ items: AgentTask[]; meta: PaginationMeta }> {
    const res = await apiClient.get(`/campaigns/${campaignId}/tasks`, { params });
    return extractData(res);
  },

  async createTask(campaignId: string, data: any): Promise<AgentTask> {
    const res = await apiClient.post(`/campaigns/${campaignId}/tasks`, data);
    return extractData(res);
  },

  async updateTask(campaignId: string, taskId: string, data: any): Promise<AgentTask> {
    const res = await apiClient.put(`/campaigns/${campaignId}/tasks/${taskId}`, data);
    return extractData(res);
  },

  async deleteTask(campaignId: string, taskId: string): Promise<void> {
    await apiClient.delete(`/campaigns/${campaignId}/tasks/${taskId}`);
  },
};