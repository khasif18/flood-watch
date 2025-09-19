'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import type { FloodAlert, Severity, WaterLevelSensor, WeatherData } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import ReportList from '@/components/report-list';
import ReportDetail from '@/components/report-detail';
import SensorList from '@/components/sensor-list';
import WeatherForecast from '@/components/weather-forecast';
import dynamic from 'next/dynamic';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from './ui/resizable';
import { Skeleton } from './ui/skeleton';

interface DashboardClientProps {
  sensors: WaterLevelSensor[];
  weather: WeatherData;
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


export default function DashboardClient({ sensors, weather }: DashboardClientProps) {
  const [alerts, setAlerts] = useState<FloodAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({ severity: 'All', search: '' });
  const [route, setRoute] = useState<{ start: [number, number], end: [number, number] } | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  useEffect(() => {
    setIsLoading(true);
    const q = query(collection(db, 'flood-alerts'), orderBy('time', 'desc'));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const alertsData: FloodAlert[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        alertsData.push({
          id: doc.id,
          location: data.location,
          severity: data.severity,
          time: data.time?.toDate().toISOString() || new Date().toISOString(),
          report: data.report,
          coordinates: data.coordinates,
          verified: data.verified,
          verificationReason: data.verificationReason,
          photoUrl: data.photoUrl,
        });
      });
      setAlerts(alertsData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching real-time alerts:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);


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
    setRoute(null); // Clear route when selecting a new alert
    if (id && audioRef.current) {
        audioRef.current.play().catch(error => console.error("Audio play failed:", error));
    }
  };

  const handleGetDirections = () => {
    if (selectedAlert) {
      // For demonstration, we'll use a fixed starting point for the rescue team.
      // In a real app, this could be dynamic.
      const rescueTeamStart: [number, number] = [17.7285, 83.3156]; // Example: GVMC Main Office
      setRoute({
        start: rescueTeamStart,
        end: [selectedAlert.coordinates.lat, selectedAlert.coordinates.lng],
      });
    }
  }
  
  const center = useMemo(() => {
    const alert = alerts.find(a => a.id === selectedAlertId);
    return alert ? [alert.coordinates.lat, alert.coordinates.lng] as [number, number] : [17.6868, 83.2185] as [number, number];
  }, [selectedAlertId, alerts]);

  const defaultZoom = useMemo(() => selectedAlertId ? 14 : 11, [selectedAlertId]);

  return (
    <ResizablePanelGroup direction="horizontal" className="h-full w-full">
      <ResizablePanel defaultSize={30} minSize={25} maxSize={40}>
         <aside className="w-full h-full flex-shrink-0 bg-card border-r flex flex-col">
          <div className="flex-grow overflow-y-auto">
            {selectedAlert ? (
              <ReportDetail 
                alert={selectedAlert} 
                onBack={() => handleSelectAlert(null)}
                onGetDirections={handleGetDirections}
              />
            ) : (
              <ReportList
                alerts={filteredAlerts}
                filters={filters}
                onSetFilters={setFilters}
                onSelectAlert={handleSelectAlert}
                isLoading={isLoading}
              />
            )}
          </div>
        </aside>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={50} minSize={30}>
        <ResizablePanelGroup direction="vertical">
            <ResizablePanel defaultSize={70} minSize={50}>
                <main className="flex-1 h-full w-full">
                    <MapView
                    alerts={filteredAlerts}
                    sensors={sensors}
                    selectedAlertId={selectedAlertId}
                    onSelectAlert={handleSelectAlert}
                    route={route}
                    />
                </main>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={30} minSize={20}>
                <SensorList sensors={sensors} />
            </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
       <ResizableHandle withHandle />
        <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
            <WeatherForecast weather={weather} />
        </ResizablePanel>
       <audio ref={audioRef} src="/beep.mp3" preload="auto"></audio>
    </ResizablePanelGroup>
  );
}
