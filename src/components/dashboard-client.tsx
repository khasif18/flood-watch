'use client';

import { useState, useMemo, useRef } from 'react';
import type { FloodAlert, Severity, WaterLevelSensor } from '@/lib/types';
import ReportList from '@/components/report-list';
import ReportDetail from '@/components/report-detail';
import dynamic from 'next/dynamic';

interface DashboardClientProps {
  alerts: FloodAlert[];
  sensors: WaterLevelSensor[];
}

export type Filters = {
  severity: Severity | 'All';
  search: string;
};

// The map component is dynamically imported to prevent server-side rendering issues.
const MapView = dynamic(() => import('@/components/map-view'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-muted flex items-center justify-center"><p>Loading map...</p></div>
});


export default function DashboardClient({ alerts, sensors }: DashboardClientProps) {
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({ severity: 'All', search: '' });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const filteredAlerts = useMemo(() => {
    return alerts.filter(alert => {
      const severityMatch = filters.severity === 'All' || alert.severity === filters.severity;
      const searchMatch = filters.search === '' || alert.location.toLowerCase().includes(filters.search.toLowerCase());
      return severityMatch && searchMatch;
    });
  }, [alerts, filters]);

  const selectedAlert = useMemo(() => {
    return alerts.find(a => a.id === selectedAlertId) || null;
  }, [alerts, selectedAlertId]);

  const handleSelectAlert = (id: string | null) => {
    setSelectedAlertId(id);
    if (id && audioRef.current) {
        audioRef.current.play().catch(error => console.error("Audio play failed:", error));
    }
  };
  
  const center = useMemo(() => {
    const alert = alerts.find(a => a.id === selectedAlertId);
    return alert ? [alert.coordinates.lat, alert.coordinates.lng] as [number, number] : [17.6868, 83.2185] as [number, number];
  }, [selectedAlertId, alerts]);

  const defaultZoom = useMemo(() => selectedAlertId ? 14 : 11, [selectedAlertId]);

  return (
    <>
      <aside className="w-full max-w-md flex-shrink-0 bg-card border-r flex flex-col">
        <div className="flex-grow overflow-y-auto">
          {selectedAlert ? (
            <ReportDetail alert={selectedAlert} onBack={() => handleSelectAlert(null)} />
          ) : (
            <ReportList
              alerts={filteredAlerts}
              filters={filters}
              onSetFilters={setFilters}
              onSelectAlert={handleSelectAlert}
            />
          )}
        </div>
      </aside>

      <main className="flex-1">
        <MapView
          alerts={filteredAlerts}
          sensors={sensors}
          selectedAlertId={selectedAlertId}
          onSelectAlert={handleSelectAlert}
          center={center}
          zoom={defaultZoom}
        />
        <audio ref={audioRef} src="/beep.mp3" preload="auto"></audio>
      </main>
    </>
  );
}
