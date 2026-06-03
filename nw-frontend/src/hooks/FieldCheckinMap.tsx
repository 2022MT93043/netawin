import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useLiveCheckins, useLiveBooths } from '@/hooks/useElectionDay';
import { Spinner } from '@/components/ui/Spinner';
import { formatDate } from '@/utils/format';

// Custom icons for the map
const agentIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const boothIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const DEFAULT_CENTER: L.LatLngExpression = [20.5937, 78.9629];
const DEFAULT_ZOOM = 13;

export function FieldCheckinMap() {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);

  const { data: checkins, isLoading: loadingCheckins } = useLiveCheckins();
  const { data: booths, isLoading: loadingBooths } = useLiveBooths();

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    mapInstanceRef.current = L.map(mapRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(mapInstanceRef.current);

    markerLayerRef.current = L.layerGroup().addTo(mapInstanceRef.current);
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !markerLayerRef.current) return;

    const map = mapInstanceRef.current;
    const markerLayer = markerLayerRef.current;

    markerLayer.clearLayers();

    const positions = [
      ...(checkins?.map((c: any) => [c.lat, c.lng] as L.LatLngExpression) || []),
      ...(booths?.filter((b: any) => b.centroidLat).map((b: any) => [b.centroidLat, b.centroidLng] as L.LatLngExpression) || []),
    ] as L.LatLngBoundsExpression;

    booths?.filter((b) => (b as any).centroidLat).forEach((booth) => {
      const marker = L.marker([(booth as any).centroidLat, (booth as any).centroidLng], {
        icon: boothIcon,
      }).addTo(markerLayer);

      marker.bindPopup(`
        <div>
          <strong>Booth ${(booth as any).boothNumber}</strong><br />
          ${(booth as any).name}
        </div>
      `);
    });

    checkins?.forEach((checkin: any) => {
      const marker = L.marker([checkin.lat, checkin.lng], {
        icon: agentIcon,
      }).addTo(markerLayer);

      marker.bindPopup(`
        <div>
          <strong>${checkin.agentName}</strong><br />
          ${checkin.agentPhone}<br />
          Checked in at ${formatDate(checkin.checkedInAt)}<br />
          Near Booth ${checkin.boothNumber}
        </div>
      `);
    });

    if (positions.length > 0) {
      map.fitBounds(positions, { padding: [50, 50] });
    } else {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
    }
  }, [booths, checkins]);

  if (loadingCheckins || loadingBooths) {
    return (
      <div className="h-[500px] flex items-center justify-center bg-surface-900 rounded-lg">
        <Spinner size="lg" />
      </div>
    );
  }

  return <div ref={mapRef} className="h-[600px] w-full rounded-lg overflow-hidden border border-white/10 z-0" />;
}
