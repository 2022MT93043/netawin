import { apiClient, extractData } from './api';
import type { Voter, PaginationMeta } from '@/types';

export interface CreateVoterDto {
  name: string;
  phone?: string;
  epicId?: string;
  boothNumber?: string;
  age?: number;
  gender?: 'M' | 'F' | 'OTHER';
  supportStatus?: string;
  isSupporter?: boolean;
  consentGiven?: boolean;
  notes?: string;
}

export interface UpdateVoterDto extends Partial<CreateVoterDto> {}

export interface VoterListQuery {
  page?: number;
  limit?: number;
  search?: string;
  supportStatus?: string | string[];
  boothNumber?: string;
  agentId?: string;
  consentGiven?: boolean;
  gender?: string;
  ageFrom?: number;
  ageTo?: number;
}

export interface ImportVoterRow {
  name: string;
  phone?: string;
  epicId?: string;
  boothNumber?: string;
  age?: number;
  gender?: string;
  supportStatus?: string;
  tags?: string[];
}

export interface BulkImportResult {
  created: number;
  skipped: number;
  errors: Array<{ index: number; reason: string }>;
}

export interface ImportJobStatus {
  jobId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: {
    processed: number;
    created: number;
    skipped: number;
    errors: Array<{ index: number; reason: string }>;
  };
  errorMessage?: string;
}

export const voterService = {
  async list(params: VoterListQuery = {}): Promise<{ items: Voter[]; meta: PaginationMeta }> {
    const queryParams = { ...params } as Record<string, any>;
    if (Array.isArray(queryParams.supportStatus)) {
      queryParams.supportStatus = queryParams.supportStatus.join(',');
    }
    const res = await apiClient.get('/agents/voters', { params: queryParams });
    return extractData(res);
  },

  async getById(id: string): Promise<Voter> {
    const res = await apiClient.get(`/agents/voters/${id}`);
    return extractData(res);
  },

  async create(data: CreateVoterDto): Promise<Voter> {
    const res = await apiClient.post('/agents/voters', data);
    return extractData(res);
  },

  async update(id: string, data: UpdateVoterDto): Promise<Voter> {
    const res = await apiClient.put(`/agents/voters/${id}`, data);
    return extractData(res);
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/agents/voters/${id}`);
  },

  async bulkDelete(ids: string[]): Promise<{ deleted: number }> {
    const res = await apiClient.delete('/voters/bulk', { data: { ids } });
    return extractData(res);
  },

  async bulkImport(voters: ImportVoterRow[] | File): Promise<{ jobId: string }> {
    // If it's a File, use multipart form data
    if (voters instanceof File) {
      const formData = new FormData();
      formData.append('file', voters);
      const res = await apiClient.post('/agents/voters/bulk-import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return extractData(res);
    }
    
    // Legacy: JSON array import (kept for backwards compatibility)
    const res = await apiClient.post('/agents/voters/bulk-import', {
      voters: voters.map((v) => ({
        ...v,
        supportStatus: v.supportStatus ?? 'UNKNOWN',
        tags: v.tags ?? [],
      })),
    });
    return extractData(res);
  },

  async getImportStatus(jobId: string): Promise<ImportJobStatus> {
    const res = await apiClient.get(`/voters/import/${jobId}`);
    return extractData(res);
  },

  async bulkUpdate(
    ids: string[],
    update: { supportStatus?: string; agentId?: string | null },
  ): Promise<{ updated: number }> {
    const res = await apiClient.patch('/voters/bulk', { ids, update });
    return extractData(res);
  },

  async exportCsv(params: Omit<VoterListQuery, 'page' | 'limit'>): Promise<void> {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (Array.isArray(params.supportStatus)) {
      query.set('supportStatus', params.supportStatus.join(','));
    } else if (params.supportStatus) {
      query.set('supportStatus', params.supportStatus);
    }
    if (params.boothNumber) query.set('boothNumber', params.boothNumber);
    if (params.gender) query.set('gender', params.gender);
    if (params.ageFrom !== undefined) query.set('ageFrom', String(params.ageFrom));
    if (params.ageTo !== undefined) query.set('ageTo', String(params.ageTo));
    const a = document.createElement('a');
    a.href = `/api/v1/agents/voters/export?${query}`;
    a.download = `voters-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  },

  async getSurveys(voterId: string): Promise<any[]> {
    const res = await apiClient.get('/agents/surveys', { params: { voterId } });
    const data = extractData(res);
    return Array.isArray(data) ? data : (data as any)?.items ?? [];
  },
};
