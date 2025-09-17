'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import type { FloodAlert, Severity } from '@/lib/types';
import L from 'leaflet';
import { useEffect, useRef } from 'react';

interface MapViewProps {
  alerts: FloodAlert[];
  selectedAlertId: string | null;
  onSelectAlert: (id: string | null) => void;
  center: [number, number];
  zoom: number;
}

const getIcon = (severity: Severity, isSelected: boolean) => {
  const severityColors: Record<Severity, string> = {
    Low: '#3b82f6', // blue-500
    Medium: '#facc15', // yellow-400
    High: 'hsl(var(--accent))',
    Critical: 'hsl(var(--destructive))',
  };

  const color = severityColors[severity];
  const scale = isSelected ? 1.5 : 1;
  const zIndex = isSelected ? 1000 : 500;

  return L.divIcon({
    html: `
      <div style="z-index: ${zIndex}; position: relative;">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="${color}"
          xmlns="http://www.w3.org/2000/svg"
          style="transform: scale(${scale}); transition: transform 0.2s ease-in-out;"
        >
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          <circle cx="12" cy="9.5" r="2.5" fill="white" />
        </svg>
      </div>
    `,
    className: 'leaflet-div-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -24],
  });
};

export default function MapView({ alerts, selectedAlertId, onSelectAlert, center, zoom }: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  
  useEffect(() => {
    // Fly to new center and zoom
    if (mapRef.current) {
      mapRef.current.flyTo(center, zoom, {
        duration: 0.5,
      });
    }
  }, [center, zoom]);

  useEffect(() => {
    if (!mapRef.current) return;
    
    // Remove markers that are no longer in the alerts list
    Object.keys(markersRef.current).forEach(alertId => {
      if (!alerts.find(a => a.id === alertId)) {
        if(mapRef.current?.hasLayer(markersRef.current[alertId])) {
           mapRef.current?.removeLayer(markersRef.current[alertId]);
        }
        delete markersRef.current[alertId];
      }
    });

    // Add/update markers
    alerts.forEach(alert => {
      const isSelected = selectedAlertId === alert.id;
      const icon = getIcon(alert.severity, isSelected);
      
      if (markersRef.current[alert.id]) {
        // Update existing marker
        const marker = markersRef.current[alert.id];
        marker.setIcon(icon);
        if (isSelected) {
          marker.setZIndexOffset(1000);
        } else {
          marker.setZIndexOffset(0);
        }
      } else {
        // Create new marker
        const marker = L.marker([alert.coordinates.lat, alert.coordinates.lng], { icon })
          .on('click', () => onSelectAlert(alert.id));
        
        marker.bindPopup(`
          <div class="font-bold">${alert.location}</div>
          <div class="capitalize">Severity: ${alert.severity}</div>
        `);
        
        markersRef.current[alert.id] = marker;
        if(mapRef.current) {
            marker.addTo(mapRef.current);
        }
      }
    });

  }, [alerts, selectedAlertId, onSelectAlert]);
  
  return (
    <div className="w-full h-full bg-muted" style={{ zIndex: 0 }}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
      </MapContainer>
    </div>
  );
}
