import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  RefreshCw,
  Loader2,
  MapPin,
  TrendingUp,
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
} from 'lucide-react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  geoService,
  type GeoLevel,
  type HeatmapTile,
  type GeoRecommendation,
  type AreaWatch,
  type OppTier,
} from '@/services/geo.service';

// ── Constants ─────────────────────────────────────────────────────────────────

const TIER_COLOR: Record<string, string> = {
  HOT: '#EF4444',
  WARM: '#F97316',
  COLD: '#3B82F6',
  NEUTRAL: '#6B7280',
};

const TIER_BADGE: Record<string, 'error' | 'warning' | 'info' | 'default'> = {
  HOT: 'error',
  WARM: 'warning',
  COLD: 'info',
  NEUTRAL: 'default',
};

const LEVELS: GeoLevel[] = ['STATE', 'DISTRICT', 'CONSTITUENCY', 'SECTOR', 'BOOTH'];

// India center as default
const INDIA_CENTER: [number, number] = [20.5937, 78.9629];
const DEFAULT_ZOOM = 6;

// ── Helpers ───────────────────────────────────────────────────────────────────

function tierColor(tier: OppTier | null | string): string {
  return tier ? (TIER_COLOR[tier] ?? '#6B7280') : '#6B7280';
}

function tileRadius(score: number): number {
  return Math.max(8, score * 0.25);
}

// ── Sub-components ────────────────────────────────────────────────────────────

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-surface-400 mb-0.5">
        <span>{label}</span>
        <span>{value.toFixed(1)}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/10">
        <div
          className="h-1.5 rounded-full bg-primary-400 transition-all"
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
    </div>
  );
}

function NodeDetailPanel({
  tile,
  onAddWatch,
  onRecompute,
  addingWatch,
  recomputing,
}: {
  tile: HeatmapTile | null;
  onAddWatch: (tile: HeatmapTile) => void;
  onRecompute: () => void;
  addingWatch: boolean;
  recomputing: boolean;
}) {
  if (!tile) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-surface-500 gap-3 py-12">
        <MapPin size={32} className="opacity-40" />
        <p className="text-sm">Click a node on the map to see details</p>
      </div>
    );
  }

  const gap = tile.oppEffortGap;

  return (
    <div className="space-y-4 overflow-y-auto h-full pr-1">
      {/* Header */}
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-white text-lg leading-tight">{tile.name}</h3>
          {tile.tier && (
            <Badge variant={TIER_BADGE[tile.tier] ?? 'default'}>{tile.tier}</Badge>
          )}
        </div>
        {tile.boothNumber && (
          <p className="text-xs text-surface-400 mt-0.5">Booth #{tile.boothNumber}</p>
        )}
      </div>

      {/* Big score */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-[#0F1923]/60 rounded-brand p-3 text-center">
          <p className="text-2xl font-bold text-white">{tile.score.toFixed(0)}</p>
          <p className="text-[10px] text-surface-400 uppercase tracking-wide mt-0.5">Opp Score</p>
        </div>
        <div className="bg-[#0F1923]/60 rounded-brand p-3 text-center">
          <p className="text-2xl font-bold text-primary-400">{tile.effortApplied.toFixed(0)}</p>
          <p className="text-[10px] text-surface-400 uppercase tracking-wide mt-0.5">Effort</p>
        </div>
        <div className="bg-[#0F1923]/60 rounded-brand p-3 text-center">
          <p
            className="text-2xl font-bold"
            style={{ color: gap > 30 ? '#EF4444' : gap > 10 ? '#F97316' : '#22C55E' }}
          >
            {gap.toFixed(0)}
          </p>
          <p className="text-[10px] text-surface-400 uppercase tracking-wide mt-0.5">Gap</p>
        </div>
      </div>

      {/* Sub-scores */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-surface-400 uppercase tracking-wide">Score Breakdown</p>
        <ScoreBar label="Overall Score" value={tile.score} />
        <ScoreBar label="Effort Applied" value={tile.effortApplied} />
        <ScoreBar label="Opp-Effort Gap" value={tile.oppEffortGap} />
      </div>

      {/* Coordinates */}
      {tile.lat !== null && tile.lng !== null && (
        <p className="text-xs text-surface-500">
          {tile.lat.toFixed(4)}, {tile.lng.toFixed(4)}
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-2 pt-2 border-t border-white/5">
        <Button
          size="sm"
          variant="outline"
          onClick={() => onAddWatch(tile)}
          loading={addingWatch}
          className="w-full justify-center"
        >
          <Bookmark size={13} /> Add to Watch
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={onRecompute}
          loading={recomputing}
          className="w-full justify-center text-surface-400"
        >
          <RefreshCw size={13} /> Recompute All
        </Button>
      </div>
    </div>
  );
}

function RecommendationCard({ rec }: { rec: GeoRecommendation }) {
  return (
    <div className="flex-shrink-0 w-64 bg-[#1E2A3A] border border-white/5 rounded-brand p-3 space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-white truncate">{rec.geoNode.name}</p>
        <Badge variant={TIER_BADGE[rec.tier] ?? 'default'} className="flex-shrink-0">
          {rec.tier}
        </Badge>
      </div>
      <p className="text-xs text-surface-400">
        Score: <span className="text-white">{rec.score.toFixed(0)}</span> · Gap:{' '}
        <span className="text-warning">{rec.oppEffortGap.toFixed(0)}</span>
      </p>
      {rec.recommendation && (
        <p className="text-xs text-surface-300 line-clamp-2">{rec.recommendation}</p>
      )}
    </div>
  );
}

function AreaWatchCard({
  watch,
  nodes,
  onRemove,
  onFocus,
}: {
  watch: AreaWatch;
  nodes: HeatmapTile[];
  onRemove: (id: string) => void;
  onFocus: (ids: string[]) => void;
}) {
  const names = watch.geoNodeIds
    .slice(0, 3)
    .map((id) => nodes.find((n) => n.geoNodeId === id)?.name ?? id.slice(0, 8))
    .join(', ');

  return (
    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-white/5 last:border-0">
      <div className="flex items-center gap-2 min-w-0">
        <BookmarkCheck size={14} className="text-primary-400 flex-shrink-0" />
        <div className="min-w-0">
          <p className="text-sm text-white truncate">{names || 'Watch'}</p>
          <p className="text-xs text-surface-400">{watch.priority}</p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onFocus(watch.geoNodeIds)}
          className="p-1 text-surface-400 hover:text-primary-400 transition-colors"
          title="Focus"
        >
          <ChevronRight size={14} />
        </button>
        <button
          onClick={() => onRemove(watch.id)}
          className="p-1 text-surface-400 hover:text-error transition-colors"
          title="Remove watch"
        >
          ×
        </button>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function GeoHeatmapPage() {
  const qc = useQueryClient();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.CircleMarker[]>([]);
  
  const [selectedLevel, setSelectedLevel] = useState<GeoLevel>('BOOTH');
  const [selectedTile, setSelectedTile] = useState<HeatmapTile | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>(INDIA_CENTER);
  const [overlayMode, setOverlayMode] = useState<'score' | 'effort' | 'gap'>('score');

  // ── Root nodes ──
  const { data: rootNodes = [], isLoading: loadingNodes } = useQuery({
    queryKey: ['geo', 'nodes', 'root'],
    queryFn: () => geoService.listNodes(),
    staleTime: 10 * 60 * 1000,
  });

  const [rootNodeId, setRootNodeId] = useState<string>('');

  useEffect(() => {
    if (rootNodes.length > 0 && !rootNodeId) {
      setRootNodeId(rootNodes[0]!.id);
      if (rootNodes[0]!.centroidLat && rootNodes[0]!.centroidLng) {
        setMapCenter([rootNodes[0]!.centroidLat!, rootNodes[0]!.centroidLng!]);
      }
    }
  }, [rootNodes, rootNodeId]);

  // ── Initialize map with vanilla Leaflet ──
  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView(mapCenter, DEFAULT_ZOOM);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(mapInstanceRef.current);
    } else {
      mapInstanceRef.current.setView(mapCenter, DEFAULT_ZOOM);
    }
  }, [mapCenter]);

  // ── Heatmap ──
  const { data: tiles = [], isLoading: loadingHeatmap } = useQuery({
    queryKey: ['geo', 'heatmap', rootNodeId, selectedLevel],
    queryFn: () => geoService.getHeatmap(rootNodeId, selectedLevel),
    enabled: Boolean(rootNodeId),
    staleTime: 5 * 60 * 1000,
  });

  const tilesWithCoords = tiles.filter((t) => t.lat !== null && t.lng !== null);

  // ── Update markers when tiles change ──
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => mapInstanceRef.current?.removeLayer(marker));
    markersRef.current = [];

    // Add new markers
    tilesWithCoords.forEach((tile) => {
      const marker = L.circleMarker([tile.lat!, tile.lng!], {
        color: tierColor(tile.tier),
        fillColor: tierColor(tile.tier),
        fillOpacity: selectedTile?.geoNodeId === tile.geoNodeId ? 0.9 : 0.65,
        weight: selectedTile?.geoNodeId === tile.geoNodeId ? 2 : 1,
        radius: tileRadius(overlayValue(tile)),
      }).addTo(mapInstanceRef.current);

      marker.on('click', () => {
        setSelectedTile(tile);
        setMapCenter([tile.lat!, tile.lng!]);
      });

      markersRef.current.push(marker);
    });
  }, [tilesWithCoords, selectedTile]);

  // ── Recommendations ──
  const { data: recommendations = [] } = useQuery({
    queryKey: ['geo', 'recommendations'],
    queryFn: () => geoService.getRecommendations(),
    staleTime: 5 * 60 * 1000,
  });

  // ── AreaWatches ──
  const { data: areaWatches = [] } = useQuery({
    queryKey: ['geo', 'area-watches'],
    queryFn: () => geoService.listAreaWatches(),
    staleTime: 2 * 60 * 1000,
  });

  // ── Mutations ──
  const { mutate: addWatch, isPending: addingWatch } = useMutation({
    mutationFn: (tile: HeatmapTile) =>
      geoService.createAreaWatch([tile.geoNodeId]),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['geo', 'area-watches'] });
      toast.success('Added to watch list');
    },
    onError: () => toast.error('Failed to add watch'),
  });

  const { mutate: removeWatch } = useMutation({
    mutationFn: (id: string) => geoService.deactivateAreaWatch(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['geo', 'area-watches'] });
      toast.success('Watch removed');
    },
  });

  const { mutate: recompute, isPending: recomputing } = useMutation({
    mutationFn: () => geoService.recompute(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['geo', 'heatmap'] });
      toast.success('Recompute triggered');
    },
    onError: () => toast.error('Recompute failed'),
  });

  // ── Focus on watched node ──
  function focusOnNodes(ids: string[]) {
    const tile = tiles.find((t) => ids.includes(t.geoNodeId));
    if (tile) {
      setSelectedTile(tile);
      if (tile.lat !== null && tile.lng !== null) {
        setMapCenter([tile.lat, tile.lng]);
      }
    }
  }

  // ── Overlay value helper ──
  function overlayValue(tile: HeatmapTile): number {
    if (overlayMode === 'effort') return tile.effortApplied;
    if (overlayMode === 'gap') return tile.oppEffortGap;
    return tile.score;
  }

  const isLoading = loadingNodes || (loadingHeatmap && rootNodeId !== '');

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-8rem)] animate-fade-in">
      <PageHeader
        title="Geo Intelligence"
        subtitle="Opportunity heatmap and area recommendations."
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Geo Intelligence' }]}
      />

      {/* Filter bar */}
      <Card className="bg-[#1E2A3A] border-white/5 flex-shrink-0">
        <CardBody>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-xs text-surface-400 font-medium">Root Node</label>
              <select
                value={rootNodeId}
                onChange={(e) => setRootNodeId(e.target.value)}
                className="bg-[#0F1923] border border-white/10 text-white text-sm rounded-brand px-2 py-1"
              >
                {rootNodes.map((n) => (
                  <option key={n.id} value={n.id}>{n.name}</option>
                ))}
                {rootNodes.length === 0 && <option value="">No nodes found</option>}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs text-surface-400 font-medium">Level</label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value as GeoLevel)}
                className="bg-[#0F1923] border border-white/10 text-white text-sm rounded-brand px-2 py-1"
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label className="text-xs text-surface-400 font-medium">Show</label>
              {([
                { value: 'score', label: 'Opp Score' },
                { value: 'effort', label: 'Effort' },
                { value: 'gap', label: 'Gap' },
              ] as const).map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setOverlayMode(opt.value)}
                  className={`px-2.5 py-1 rounded-brand text-xs font-medium transition-colors ${
                    overlayMode === opt.value
                      ? 'bg-primary-500 text-white'
                      : 'bg-white/5 text-surface-300 hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="ml-auto flex items-center gap-2">
              <span className="text-xs text-surface-400">
                {tilesWithCoords.length} nodes plotted
              </span>
              {/* Legend */}
              {(['HOT', 'WARM', 'COLD', 'NEUTRAL'] as OppTier[]).map((tier) => (
                <span key={tier} className="flex items-center gap-1 text-xs text-surface-300">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: TIER_COLOR[tier] }}
                  />
                  {tier}
                </span>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Main: Map + Detail panel */}
      <div className="flex gap-4 flex-1 min-h-0">
        {/* Map */}
        <div className="flex-1 rounded-brand overflow-hidden border border-white/5 relative">
          {isLoading && (
            <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-[#0F1923]/70">
              <Loader2 className="animate-spin text-primary-400" size={32} />
            </div>
          )}

          {rootNodes.length === 0 && !loadingNodes ? (
            <div className="flex flex-col items-center justify-center h-full bg-[#0F1923] gap-3 text-surface-500">
              <AlertCircle size={36} />
              <p className="text-sm">No geo nodes configured.</p>
              <p className="text-xs">Add constituency data in the backend to enable the heatmap.</p>
            </div>
          ) : (
            <div ref={mapRef} style={{ height: '100%', width: '100%', background: '#0F1923' }} />
          )}
        </div>

        {/* Right panel: Node detail + AreaWatches */}
        <div className="w-80 flex-shrink-0 flex flex-col gap-3 overflow-hidden">
          <Card className="bg-[#1E2A3A] border-white/5 flex-1 min-h-0">
            <CardHeader>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <TrendingUp size={15} className="text-primary-400" /> Node Detail
              </h3>
            </CardHeader>
            <CardBody className="overflow-y-auto">
              <NodeDetailPanel
                tile={selectedTile}
                onAddWatch={(t) => addWatch(t)}
                onRecompute={() => recompute()}
                addingWatch={addingWatch}
                recomputing={recomputing}
              />
            </CardBody>
          </Card>

          {/* AreaWatches */}
          <Card className="bg-[#1E2A3A] border-white/5 flex-shrink-0 max-h-48 overflow-hidden flex flex-col">
            <CardHeader>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Bookmark size={15} className="text-primary-400" /> Area Watches
                {areaWatches.length > 0 && (
                  <span className="ml-auto text-xs text-surface-400">{areaWatches.length}</span>
                )}
              </h3>
            </CardHeader>
            <CardBody className="overflow-y-auto p-0 px-4">
              {areaWatches.length === 0 ? (
                <p className="text-xs text-surface-500 py-3 text-center">No active watches</p>
              ) : (
                areaWatches.map((w) => (
                  <AreaWatchCard
                    key={w.id}
                    watch={w}
                    nodes={tiles}
                    onRemove={(id) => removeWatch(id)}
                    onFocus={focusOnNodes}
                  />
                ))
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Recommendations strip */}
      {recommendations.length > 0 && (
        <div className="flex-shrink-0">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle size={15} className="text-warning" />
            <h3 className="text-sm font-semibold text-white">
              Top Under-Served Areas ({recommendations.length})
            </h3>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {recommendations.slice(0, 5).map((rec) => (
              <RecommendationCard key={rec.id} rec={rec} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
