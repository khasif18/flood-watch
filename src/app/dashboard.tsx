import type { FloodAlert, WaterLevelSensor, WeatherData } from '@/lib/types';
import DashboardClient from '@/components/dashboard-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FloodWatch Dashboard',
  description: 'Real-time flood alert monitoring and response coordination.',
};

interface DashboardProps {
    alerts: FloodAlert[];
    sensors: WaterLevelSensor[];
    weather: WeatherData;
}

export default function Dashboard({ alerts, sensors, weather }: DashboardProps) {
  return (
    <main className="h-full w-full bg-background text-foreground overflow-hidden">
      <div className="flex h-full">
        <DashboardClient initialAlerts={alerts} sensors={sensors} weather={weather} />
      </div>
    </main>
  );
}
