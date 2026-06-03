import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/analytics.service';
import { keys } from '@/lib/queryKeys';
import { STALE } from '@/lib/queryClient';

export function useAnalyticsOverview(from?: string, to?: string) {
  return useQuery({
    queryKey: keys.analytics.overview({ from, to }),
    queryFn: () => analyticsService.getOverview(from, to),
    staleTime: STALE.MEDIUM,
  });
}

export function useSocialPerformance(dateFrom: string, dateTo: string, channel?: string) {
  return useQuery({
    queryKey: keys.analytics.channels({ from: dateFrom, to: dateTo, channel }),
    queryFn: () => analyticsService.getSocialPerformance(dateFrom, dateTo, channel),
    enabled: Boolean(dateFrom && dateTo),
    staleTime: STALE.MEDIUM,
  });
}

export function useVoterStats() {
  return useQuery({
    queryKey: [...keys.analytics.all, 'voters'] as const,
    queryFn: () => analyticsService.getVoterStats(),
    staleTime: STALE.LONG,
  });
}

export function useSupportDistribution() {
  return useQuery({
    queryKey: [...keys.analytics.all, 'support-distribution'] as const,
    queryFn: async () => ({
      confirmed: 0,
      neutral: 0,
      opposition: 0,
    }),
    staleTime: STALE.MEDIUM,
  });
}

export function useAgentPerformance(from?: string, to?: string) {
  return useQuery({
    queryKey: [...keys.analytics.all, 'agents', from, to] as const,
    queryFn: () => analyticsService.getAgentPerformance(from, to),
    staleTime: STALE.MEDIUM,
  });
}

export function useBoothAnalytics(boothNumber?: string) {
  return useQuery({
    queryKey: keys.analytics.booth(boothNumber),
    queryFn: () => analyticsService.getBoothTurnout(boothNumber),
    staleTime: STALE.MEDIUM,
  });
}

export function useVoterAnalytics(voterId: string) {
  return useQuery({
    queryKey: [...keys.analytics.all, 'voter-detail', voterId] as const,
    queryFn: async () => {
      const { apiClient, extractData } = await import('@/services/api');
      const res = await apiClient.get('/agents/surveys', { params: { voterId } });
      const data = extractData(res);
      const items = Array.isArray(data) ? data : (data as any)?.items ?? [];
      return { surveyResponses: items };
    },
    enabled: Boolean(voterId),
    staleTime: STALE.MEDIUM,
  });
}

export function useChannelMetrics(params: { from: string; to: string; channel?: string }) {
  return useQuery({
    queryKey: keys.analytics.channels(params),
    queryFn: () => analyticsService.getChannelMetrics(params),
    enabled: Boolean(params.from && params.to),
    staleTime: STALE.MEDIUM,
  });
}

export function useTopContent(dateFrom: string, dateTo: string, channel?: string, limit?: number) {
  return useQuery({
    queryKey: [...keys.analytics.all, 'top-content', dateFrom, dateTo, channel, limit] as const,
    queryFn: () => analyticsService.getTopContent(dateFrom, dateTo, channel, limit),
    enabled: Boolean(dateFrom && dateTo),
    staleTime: STALE.MEDIUM,
  });
}

export function useCampaignAnalytics(campaignId: string) {
  return useQuery({
    queryKey: [...keys.analytics.all, 'campaign', campaignId] as const,
    queryFn: () => analyticsService.getCampaignAnalytics(campaignId),
    enabled: Boolean(campaignId),
    staleTime: STALE.MEDIUM,
  });
}

export function useCampaignTopAgents(campaignId: string, limit = 5) {
  return useQuery({
    queryKey: [...keys.analytics.all, 'campaign-top-agents', campaignId, limit] as const,
    queryFn: () => analyticsService.getCampaignTopAgents(campaignId, limit),
    enabled: Boolean(campaignId),
    staleTime: STALE.MEDIUM,
  });
}
