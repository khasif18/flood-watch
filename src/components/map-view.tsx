'use client';

import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import type { FloodAlert, Severity, WaterLevelSensor } from '@/lib/types';
import L from 'leaflet';
import { useEffect, useState } from 'react';
import { Waves } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';


interface MapViewProps {
  alerts: FloodAlert[];
  sensors: WaterLevelSensor[];
  selectedAlertId: string | null;
  onSelectAlert: (id: string | null) => void;
  center: [number, number];
  zoom: number;
}

// A component to handle updating the map view imperatively.
// This is kept in case we need smooth transitions in the future, but for now the key prop on MapContainer handles updates.
function MapUpdater({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, {
      duration: 0.5
    });
  }, [center, zoom, map]);
  return null;
}


const getReportIcon = (severity: Severity, isSelected: boolean) => {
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

const getSensorIcon = (status: WaterLevelSensor['status']) => {
    const statusColors: Record<WaterLevelSensor['status'], string> = {
        Normal: '#22c55e', // green-500
        Elevated: '#f59e0b', // amber-500
        High: 'hsl(var(--accent))',
        Critical: 'hsl(var(--destructive))',
    };
    
    const color = statusColors[status];
    const iconMarkup = renderToStaticMarkup(<Waves color={color} fill={color} fillOpacity={0.3} />);

    return L.divIcon({
        html: `<div class="p-1 bg-white/80 rounded-full shadow-lg backdrop-blur-sm">${iconMarkup}</div>`,
        className: 'leaflet-div-icon-sensor',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14],
    });
};


const getCircleOptions = (severity: Severity) => {
    const options: Record<Severity, { radius: number; color: string }> = {
        Low: { radius: 100, color: '#3b82f6' },
        Medium: { radius: 200, color: '#facc15' },
        High: { radius: 350, color: 'hsl(var(--accent))' },
        Critical: { radius: 500, color: 'hsl(var(--destructive))' },
    };
    return {
        ...options[severity],
        fillOpacity: 0.2,
        stroke: false,
    }
}

export default function MapView({ alerts, sensors, selectedAlertId, onSelectAlert, center, zoom }: MapViewProps) {
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <div className="w-full h-full bg-muted" style={{ zIndex: 0 }}>
      {isClient ? (
        <MapContainer
          key={`${center[0]}-${center[1]}`}
          center={center}
          zoom={zoom}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapUpdater center={center} zoom={zoom} />
          {alerts.map(alert => {
            const isSelected = selectedAlertId === alert.id;
            const icon = getReportIcon(alert.severity, isSelected);
            const circleOptions = getCircleOptions(alert.severity);

            return (
              <Marker
                key={alert.id}
                position={[alert.coordinates.lat, alert.coordinates.lng]}
                icon={icon}
                eventHandlers={{
                  click: () => onSelectAlert(alert.id),
                }}
                zIndexOffset={isSelected ? 1000 : 0}
              >
                <Popup>
                  <div className="font-bold">{alert.location}</div>
                  <div className="capitalize">Severity: {alert.severity}</div>
                </Popup>
                <Circle 
                  center={[alert.coordinates.lat, alert.coordinates.lng]} 
                  radius={circleOptions.radius}
                  pathOptions={circleOptions}
                />
              </Marker>
            )
          })}

          {sensors.map(sensor => {
              const icon = getSensorIcon(sensor.status);
              return (
                  <Marker
                      key={sensor.id}
                      position={[sensor.coordinates.lat, sensor.coordinates.lng]}
                      icon={icon}
                      zIndexOffset={400}
                  >
                      <Popup>
                          <div className="font-bold">{sensor.location}</div>
                          <div>Status: <span className="font-semibold">{sensor.status}</span></div>
                          <div>Water Level: <span className="font-semibold">{sensor.waterLevel} ft</span></div>
                          <div className="text-xs text-muted-foreground pt-1">Last reading: {new Date(sensor.lastReading).toLocaleTimeString()}</div>
                      </Popup>
                  </Marker>
              )
          })}
        </MapContainer>
      ) : <div className="w-full h-full bg-muted flex items-center justify-center"><p>Loading map...</p></div>
      }
    </div>
  );
}
