import { apiClient, extractData } from './api';

// ── Response shapes matching backend ─────────────────────────────────────────

export interface AnalyticsOverview {
  voters: { total: number; consented: number; consentRate: number };
  agents: { total: number; active: number };
  content: { created: number; published: number };
  tasks: { completed: number; total: number; completionRate: number };
  publishJobs: Record<string, number>;
  supportBreakdown: Record<string, number>;
}

export interface SocialRow {
  channel: string;
  date: string;
  reach: number;
  impressions: number;
  engagement: number;
  jobCount: number;
}

export interface VoterStats {
  bySupport: Record<string, number>;
  byGender: Record<string, number>;
  byAgeBand?: Record<'18-25' | '26-35' | '36-50' | '51+', number>;
  topBooths: { booth: string; count: number }[];
}

export interface AgentKpi {
  id: string;
  name: string;
  level: string;
  zone?: string;
  tasksCompleted: number;
  tasksPending: number;
  votersAdded: number;
  lastActiveAt?: string;
}

export interface BoothRow {
  id: string;
  boothNumber?: string;
  name: string;
  tier: 'HOT' | 'WARM' | 'COLD' | 'NEUTRAL';
  supporterRate: number | null;
  agentCount: number;
  overallScore: number | null;
  estimatedVoters?: number;
}

export interface TopContentRow {
  id: string;
  contentId: string;
  title: string;
  body: string;
  channel: string;
  engagementRate: number;
  reach: number;
  engagement: number;
  mediaUrls: string[];
  type: string;
}

export interface ChannelMetrics {
  channel: string;
  reach: number;
  impressions: number;
  engagement: number;
  clicks: number;
}

export interface AnalyticsDateRange {
  from: string;
  to: string;
}

// ── Service ───────────────────────────────────────────────────────────────────

function today() { return new Date().toISOString().split('T')[0]!; }
function daysAgo(n: number) {
  const d = new Date(); d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0]!;
}

export const analyticsService = {
  async getOverview(from = daysAgo(30), to = today()): Promise<AnalyticsOverview> {
    const res = await apiClient.get('/analytics/overview', { params: { from, to } });
    return extractData(res);
  },

  async getSocialPerformance(dateFrom: string, dateTo: string, channel?: string): Promise<SocialRow[]> {
    const res = await apiClient.get('/analytics/social', {
      params: { dateFrom, dateTo, ...(channel && { channel }) },
    });
    return extractData(res);
  },

  async getVoterStats(): Promise<VoterStats> {
    const res = await apiClient.get('/analytics/voters');
    return extractData(res);
  },

  async getAgentPerformance(from = daysAgo(30), to = today()): Promise<AgentKpi[]> {
    const res = await apiClient.get('/analytics/agents', { params: { from, to } });
    return extractData(res);
  },

  async getBoothIntelligence(): Promise<BoothRow[]> {
    const res = await apiClient.get('/analytics/booths');
    return extractData(res);
  },

  async getChannelMetrics(params: AnalyticsDateRange & { channel?: string }): Promise<ChannelMetrics[]> {
    const res = await apiClient.get('/analytics/channels', { params });
    return extractData(res);
  },

  async getBoothTurnout(boothNumber?: string) {
    const res = await apiClient.get('/analytics/booth', {
      params: boothNumber ? { boothNumber } : undefined,
    });
    return extractData(res);
  },

  async getTopContent(dateFrom: string, dateTo: string, channel?: string, limit?: number): Promise<TopContentRow[]> {
    const res = await apiClient.get('/analytics/top-content', {
      params: { dateFrom, dateTo, ...(channel && { channel }), ...(limit && { limit }) },
    });
    return extractData(res);
  },

  async getCampaignAnalytics(campaignId: string): Promise<any> {
    const res = await apiClient.get(`/analytics/campaign/${campaignId}`);
    return extractData(res);
  },

  async getCampaignTopAgents(campaignId: string, limit = 5): Promise<any> {
    const res = await apiClient.get(`/analytics/campaign/${campaignId}/top-agents`, { params: { limit } });
    return extractData(res);
  },
};
