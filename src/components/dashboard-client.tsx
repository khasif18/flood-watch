'use client';

import { useState, useMemo } from 'react';
import type { FloodAlert, Severity } from '@/lib/types';
import MapView from '@/components/map-view';
import ReportList from '@/components/report-list';
import ReportDetail from '@/components/report-detail';
import { Waves } from 'lucide-react';

interface DashboardClientProps {
  alerts: FloodAlert[];
  apiKey: string;
}

export type Filters = {
  severity: Severity | 'All';
  search: string;
};

export default function DashboardClient({ alerts, apiKey }: DashboardClientProps) {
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
  
  const center = useMemo(() => selectedAlert ? selectedAlert.coordinates : { lat: 40.7128, lng: -74.0060 }, [selectedAlert]);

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
          apiKey={apiKey}
          alerts={filteredAlerts}
          selectedAlertId={selectedAlertId}
          onSelectAlert={handleSelectAlert}
          center={center}
        />
      </main>
    </>
  );
}
