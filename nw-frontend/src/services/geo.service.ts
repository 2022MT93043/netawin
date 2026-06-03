import { apiClient, extractData } from './api';

export type GeoLevel = 'COUNTRY' | 'STATE' | 'DISTRICT' | 'CONSTITUENCY' | 'SECTOR' | 'BOOTH' | 'MICRO_ZONE';
export type OppTier = 'HOT' | 'WARM' | 'COLD' | 'NEUTRAL';
export type WatchPriority = 'PRIMARY' | 'SECONDARY' | 'EXPLORE';

export interface GeoNode {
  id: string;
  name: string;
  level: GeoLevel;
  boothNumber?: string;
  centroidLat?: number | null;
  centroidLng?: number | null;
  estimatedVoters?: number;
  opportunityIndexes?: Array<{ tier: OppTier; overallScore: number }>;
}

export interface HeatmapTile {
  geoNodeId: string;
  name: string;
  boothNumber?: string | null;
  lat: number | null;
  lng: number | null;
  score: number;
  tier: OppTier | null;
  effortApplied: number;
  oppEffortGap: number;
}

export interface GeoRecommendation {
  id: string;
  geoNodeId: string;
  geoNode: { id: string; name: string; level: string; boothNumber?: string | null };
  tier: OppTier;
  score: number;
  effortApplied: number;
  oppEffortGap: number;
  recommendation?: string | null;
}

export interface AreaWatch {
  id: string;
  geoNodeIds: string[];
  priority: WatchPriority;
  isActive: boolean;
  createdAt: string;
}

export const geoService = {
  async listNodes(parentId?: string): Promise<GeoNode[]> {
    const res = await apiClient.get('/geo/nodes', {
      params: parentId ? { parentId } : undefined,
    });
    return extractData(res);
  },

  async getNode(id: string): Promise<GeoNode> {
    const res = await apiClient.get(`/geo/nodes/${id}`);
    return extractData(res);
  },

  async getHeatmap(rootNodeId: string, level: GeoLevel): Promise<HeatmapTile[]> {
    const res = await apiClient.get('/geo/opportunity/heatmap', {
      params: { rootNodeId, level },
    });
    return extractData(res);
  },

  async getRecommendations(): Promise<GeoRecommendation[]> {
    const res = await apiClient.get('/geo/opportunity/recommendations');
    return extractData(res);
  },

  async listAreaWatches(): Promise<AreaWatch[]> {
    const res = await apiClient.get('/geo/area-watches');
    return extractData(res);
  },

  async createAreaWatch(geoNodeIds: string[], priority: WatchPriority = 'PRIMARY'): Promise<AreaWatch> {
    const res = await apiClient.post('/geo/area-watches', { geoNodeIds, priority });
    return extractData(res);
  },

  async deactivateAreaWatch(id: string): Promise<void> {
    await apiClient.delete(`/geo/area-watches/${id}`);
  },

  async recompute(): Promise<void> {
    await apiClient.post('/geo/opportunity/recompute');
  },
};
