'use client';

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import type { FloodAlert, Severity } from '@/lib/types';
import L from 'leaflet';
import { useEffect } from 'react';

interface MapViewProps {
  alerts: FloodAlert[];
  selectedAlertId: string | null;
  onSelectAlert: (id: string | null) => void;
  center: [number, number];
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

  return L.divIcon({
    html: `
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
    `,
    className: 'leaflet-div-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -24],
  });
};

const MapUpdater = ({ center, zoom }: { center: [number, number]; zoom: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  return null;
}

export default function MapView({ alerts, selectedAlertId, onSelectAlert, center }: MapViewProps) {
  const zoom = selectedAlertId ? 14 : 11;
  
  return (
    <div className="w-full h-full bg-muted" style={{ zIndex: 0 }}>
       <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
        className='transition-all duration-500'
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        <MapUpdater center={center} zoom={zoom} />

        {alerts.map(alert => (
          <Marker
            key={alert.id}
            position={[alert.coordinates.lat, alert.coordinates.lng]}
            icon={getIcon(alert.severity, selectedAlertId === alert.id)}
            eventHandlers={{
              click: () => onSelectAlert(alert.id),
            }}
          >
            <Popup>
              <div className="font-bold">{alert.location}</div>
              <div className="capitalize">Severity: {alert.severity}</div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
