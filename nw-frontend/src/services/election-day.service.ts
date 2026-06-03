import { apiClient, extractData } from './api';

export interface BoothLiveStatus {
  boothId: string;
  boothNumber: string;
  name: string;
  address: string;
  estimatedVoters: number;
  agentCount: number;
  currentTurnout: number | null;
  lastReportedHour: number | null;
}

export const electionDayService = {
  async listBooths(): Promise<BoothLiveStatus[]> {
    const res = await apiClient.get('/voters/booths');
    return extractData(res);
  },

  async reportTurnout(boothId: string, data: { hour: number; estimatedTurnout: number; reportedByAgentId: string }) {
    const res = await apiClient.post(`/voters/booths/${boothId}/turnout`, data);
    return extractData(res);
  },

  async generateVoterSlips(boothId: string) {
    const res = await apiClient.post(`/voters/booths/${boothId}/slips/generate`);
    return extractData(res);
  },
};