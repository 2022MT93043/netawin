import { apiClient, extractData, type PagedResponse } from './api';
import type { PublishChannel, PublishJob, PublishStatus, BroadcastList } from '@/types';

export interface CreatePublishJobDto {
  contentId: string;
  channels: PublishChannel[];
  scheduledAt: string;
}

export interface PublishJobListQuery {
  status?: PublishStatus;
  channel?: PublishChannel;
  contentId?: string;
  campaignId?: string;
  page?: number;
  limit?: number;
}

export interface ChannelConnection {
  channel: PublishChannel;
  connected: boolean;
  accountName?: string;
  expiresAt?: string;
}

export interface CreateBroadcastListDto {
  name: string;
  description?: string;
  filters?: { boothNumbers?: string[]; agentIds?: string[]; tags?: string[] };
}

export const publishingService = {
  async listJobs(params: PublishJobListQuery = {}): Promise<PagedResponse<PublishJob>> {
    const res = await apiClient.get('/publishing', { params });
    return extractData(res);
  },

  async getJobById(id: string): Promise<PublishJob> {
    const res = await apiClient.get(`/publishing/${id}`);
    return extractData(res);
  },

  async schedulePublish(data: CreatePublishJobDto): Promise<PublishJob[]> {
    const res = await apiClient.post('/publishing', data);
    return extractData(res);
  },

  async cancelJob(jobId: string): Promise<void> {
    await apiClient.post(`/publishing/${jobId}/cancel`);
  },

  async getChannelConnections(): Promise<ChannelConnection[]> {
    const res = await apiClient.get('/publishing/channels');
    return extractData(res);
  },

  async connectChannel(channel: PublishChannel, accessToken: string): Promise<ChannelConnection> {
    const res = await apiClient.post('/publishing/channels', { channel, accessToken });
    return extractData(res);
  },

  async disconnectChannel(channel: PublishChannel): Promise<void> {
    await apiClient.delete(`/publishing/channels/${channel}`);
  },

  async listBroadcastLists(): Promise<BroadcastList[]> {
    const res = await apiClient.get('/publishing/broadcast-lists');
    return extractData(res);
  },

  async createBroadcastList(data: CreateBroadcastListDto): Promise<BroadcastList> {
    const res = await apiClient.post('/publishing/broadcast-lists', data);
    return extractData(res);
  },

  async deleteBroadcastList(id: string): Promise<void> {
    await apiClient.delete(`/publishing/broadcast-lists/${id}`);
  },

  async getChannelStatus(channel?: string): Promise<any> {
    const res = await apiClient.get(`/publishing/channels/status`, { params: { channel } });
    return extractData(res);
  },

  async publishNow(data: CreatePublishJobDto): Promise<PublishJob[]> {
    const res = await apiClient.post('/publishing/publish-now', data);
    return extractData(res);
  },
};
