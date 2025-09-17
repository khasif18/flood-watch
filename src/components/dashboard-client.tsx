'use client';

import { useState, useMemo } from 'react';
import type { FloodAlert, Severity } from '@/lib/types';
import ReportList from '@/components/report-list';
import ReportDetail from '@/components/report-detail';
import { Waves } from 'lucide-react';
import dynamic from 'next/dynamic';

interface DashboardClientProps {
  alerts: FloodAlert[];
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


function DashboardClient({ alerts }: DashboardClientProps) {
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({ severity: 'All', search: '' });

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
  };
  
  const center = useMemo(() => {
    const alert = alerts.find(a => a.id === selectedAlertId);
    return alert ? [alert.coordinates.lat, alert.coordinates.lng] as [number, number] : [40.7128, -74.0060] as [number, number];
  }, [selectedAlertId, alerts]);

  return (
    <>
      <aside className="w-full max-w-md flex-shrink-0 bg-card border-r flex flex-col">
        <header className="p-4 border-b flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-lg">
              <Waves className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-primary">
              FloodWatch
            </h1>
          </div>
        </header>
        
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
          selectedAlertId={selectedAlertId}
          onSelectAlert={handleSelectAlert}
          center={center}
        />
      </main>
    </>
  );
}

export default DashboardClient;
