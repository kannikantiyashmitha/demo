import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Resource } from '../types';

interface ResourceMapProps {
  resources: Resource[];
  selectedId?: string | null;
  onSelectResource?: (resourceId: string) => void;
  routeFrom?: { lat: number; lng: number; label: string } | null;
  routeTo?: { lat: number; lng: number; label: string } | null;
  heightClass?: string;
}

export const ResourceMap: React.FC<ResourceMapProps> = ({
  resources,
  selectedId,
  onSelectResource,
  routeFrom,
  routeTo,
  heightClass = 'h-[360px]',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [16.41, 80.72],
      zoom: 9,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const colorByCategory: Record<string, string> = {
      machinery: '#14532D',
      labour: '#15803D',
      storage: '#0369A1',
      transport: '#B45309',
    };

    const bounds: L.LatLngExpression[] = [];

    resources.forEach((res) => {
      if (typeof res.lat !== 'number' || typeof res.lng !== 'number') return;
      const isSelected = selectedId === res.id;
      const color = colorByCategory[res.category] || '#14532D';

      const marker = L.circleMarker([res.lat, res.lng], {
        radius: isSelected ? 11 : 8,
        color: '#FFFFFF',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.92,
      });

      const popupHtml = `
        <div style="min-width:190px;font-family:sans-serif;">
          <div style="font-size:11px;color:#4A5D4E;text-transform:capitalize;margin-bottom:2px;">
            ${res.category} · ${res.district}
          </div>
          <div style="font-weight:700;font-size:13px;color:#111C14;margin-bottom:4px;">
            ${res.title}
          </div>
          <div style="font-size:12px;color:#14532D;font-weight:600;">
            ₹${res.priceInr.toLocaleString('en-IN')} / ${res.pricingUnit}
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => {
        if (onSelectResource) {
          onSelectResource(res.id);
        }
      });

      marker.addTo(group);
      bounds.push([res.lat, res.lng]);
    });

    if (routeFrom && routeTo) {
      const fromMarker = L.circleMarker([routeFrom.lat, routeFrom.lng], {
        radius: 9,
        color: '#FFFFFF',
        weight: 2,
        fillColor: '#14532D',
        fillOpacity: 1,
      }).bindPopup(`Pickup: ${routeFrom.label}`);

      const toMarker = L.circleMarker([routeTo.lat, routeTo.lng], {
        radius: 9,
        color: '#FFFFFF',
        weight: 2,
        fillColor: '#B45309',
        fillOpacity: 1,
      }).bindPopup(`Destination: ${routeTo.label}`);

      const line = L.polyline(
        [
          [routeFrom.lat, routeFrom.lng],
          [routeTo.lat, routeTo.lng],
        ],
        {
          color: '#14532D',
          weight: 3,
          dashArray: '6, 6',
        }
      );

      fromMarker.addTo(group);
      toMarker.addTo(group);
      line.addTo(group);
      bounds.push([routeFrom.lat, routeFrom.lng], [routeTo.lat, routeTo.lng]);
    }

    if (bounds.length > 0) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [36, 36], maxZoom: 12 });
    }
  }, [resources, selectedId, routeFrom, routeTo, onSelectResource]);

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-[#DCE6DC] bg-[#EDF4EE]">
      <div ref={containerRef} className={`w-full ${heightClass}`} />
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-white border-t border-[#DCE6DC] text-xs text-[#4A5D4E]">
        <span>OpenStreetMap · Coastal Andhra Pradesh Hubs</span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#14532D] inline-block" />
            Machinery
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#15803D] inline-block" />
            Labour
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0369A1] inline-block" />
            Storage
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#B45309] inline-block" />
            Transport
          </span>
        </div>
      </div>
    </div>
  );
};
