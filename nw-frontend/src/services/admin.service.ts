import type { PaginationMeta, CampaignStatus } from '@/types';

function extractData(res: Response) {
  return res.json().then((j) => j.data ?? j);
}

export interface PlatformStats {
  totalCandidates: number;
  activeSubscriptions: number;
  mrr: number;
  contentPublishedToday: number;
  flaggedContentCount: number;
  atRiskAreasCount: number;
}

export interface Candidate {
  id: string;
  name: string;
  electionType: string;
  planTier: string;
  status: CampaignStatus;
  registeredAt: string;
  kycStatus: string;
}

export interface ModerationItem {
  id: string;
  candidateId: string;
  candidateName: string;
  contentType: string;
  flaggedReason: string;
  preview: string; // e.g., content body snippet or image URL
  createdAt: string;
}

export interface FeatureFlag {
  id: string;
  key: string;
  description: string;
  value: boolean;
  lastUpdated: string;
}

export interface AtRiskArea {
  id: string;
  region: string;
  riskCategory: string;
  alertCount: number;
  lastUpdated: string;
}

export const adminService = {
  async getPlatformStats(): Promise<PlatformStats> {
    const res = await fetch('/api/v1/admin/stats');
    return extractData(res);
  },

  async listCandidates(params: any = {}): Promise<{ items: Candidate[]; meta: PaginationMeta }> {
    const qs = new URLSearchParams(params).toString();
    const res = await fetch(`/api/v1/admin/candidates${qs ? `?${qs}` : ''}`);
    return extractData(res);
  },

  async suspendCandidate(id: string): Promise<void> {
    await fetch(`/api/v1/admin/candidates/${id}/suspend`, { method: 'POST' });
  },

  async impersonateCandidate(id: string): Promise<{ token: string; expiresAt: string }> {
    const res = await fetch(`/api/v1/admin/candidates/${id}/impersonate`, { method: 'POST' });
    return extractData(res);
  },

  async addCredits(id: string, data: { type: 'ai_credits' | 'sms'; amount: number; reason: string }): Promise<void> {
    await fetch(`/api/v1/admin/candidates/${id}/credits`, { method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' } });
  },

  async listModerationQueue(params: any = {}): Promise<{ items: ModerationItem[]; meta: PaginationMeta }> {
    const qs = new URLSearchParams(params).toString();
    const res = await fetch(`/api/v1/admin/moderation-queue${qs ? `?${qs}` : ''}`);
    return extractData(res);
  },

  async reviewModerationItem(id: string, action: 'approve' | 'reject', reason?: string): Promise<void> {
    await fetch(`/api/v1/admin/moderation-queue/${id}/action`, { method: 'POST', body: JSON.stringify({ action, reason }), headers: { 'Content-Type': 'application/json' } });
  },

  async listFeatureFlags(): Promise<FeatureFlag[]> {
    const res = await fetch('/api/v1/admin/feature-flags');
    return extractData(res);
  },

  async updateFeatureFlag(key: string, value: boolean): Promise<FeatureFlag> {
    const res = await fetch(`/api/v1/admin/feature-flags/${key}`, { method: 'PUT', body: JSON.stringify({ value }), headers: { 'Content-Type': 'application/json' } });
    return extractData(res);
  },

  async getAtRiskAreas(): Promise<any[]> {
    const res = await fetch('/api/v1/admin/at-risk-areas');
    return extractData(res);
  },
};