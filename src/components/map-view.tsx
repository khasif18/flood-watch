'use client';

import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import type { FloodAlert, Severity } from '@/lib/types';

interface MapViewProps {
  apiKey: string;
  alerts: FloodAlert[];
  selectedAlertId: string | null;
  onSelectAlert: (id: string | null) => void;
  center: { lat: number, lng: number };
}

const severityColors: Record<Severity, string> = {
  Low: '#3b82f6', // blue-500
  Medium: '#facc15', // yellow-400
  High: 'hsl(var(--accent))',
  Critical: 'hsl(var(--destructive))',
};

export default function MapView({ apiKey, alerts, selectedAlertId, onSelectAlert, center }: MapViewProps) {
  
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID;

  return (
    <div className="w-full h-full bg-muted">
      <APIProvider apiKey={apiKey}>
        <Map
          key={JSON.stringify(center)}
          defaultCenter={{ lat: 40.7128, lng: -74.0060 }}
          center={center}
          defaultZoom={11}
          zoom={selectedAlertId ? 14 : 11}
          gestureHandling={'greedy'}
          disableDefaultUI={true}
          mapId={mapId}
          className='transition-all duration-500'
        >
          {alerts.map(alert => (
            <AdvancedMarker
              key={alert.id}
              position={alert.coordinates}
              onClick={() => onSelectAlert(alert.id)}
            >
              <div className="transition-transform duration-300 ease-in-out" style={{ transform: `scale(${selectedAlertId === alert.id ? 1.5 : 1})` }}>
                <Pin
                  background={severityColors[alert.severity]}
                  borderColor={selectedAlertId === alert.id ? 'hsl(var(--foreground))' : 'hsl(var(--card))'}
                  glyphColor={'hsl(var(--card))'}
                />
              </div>
            </AdvancedMarker>
          ))}
        </Map>
      </APIProvider>
    </div>
  );
}
