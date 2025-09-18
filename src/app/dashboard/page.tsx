import Dashboard from '@/app/dashboard';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Waves, LogOut } from 'lucide-react';
import type { FloodAlert, WaterLevelSensor, WeatherData } from '@/lib/types';
import { floodAlerts as mockAlerts } from '@/lib/data';
import { format, addDays } from 'date-fns';


async function getFloodAlerts(): Promise<FloodAlert[]> {
  // Using mock data as a fallback
  const alerts: FloodAlert[] = mockAlerts.map(alert => ({
    ...alert,
    id: alert.id,
    time: new Date(alert.time).toISOString(), // Ensure time is in correct format
    verified: alert.verified === undefined ? Math.random() > 0.5 : alert.verified,
    verificationReason: alert.verificationReason || "AI analysis based on report details.",
    photoUrl: alert.photoUrl || null,
  }));
  return alerts.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
}

async function getSensorReadings(): Promise<WaterLevelSensor[]> {
    // This is a placeholder for fetching real sensor data.
    // In a real app, this would fetch from a 'water-level-sensors' collection.
    return [
        {
            id: 'sensor-01',
            location: 'Gajuwaka Industrial Area',
            waterLevel: 0.5,
            status: 'Normal',
            lastReading: new Date(Date.now() - 3600 * 1000 * 0.1).toISOString(),
            coordinates: { lat: 17.675, lng: 83.219 },
        },
        {
            id: 'sensor-02',
            location: 'Rushikonda Beach Front',
            waterLevel: 2.1,
            status: 'Elevated',
            lastReading: new Date(Date.now() - 3600 * 1000 * 0.2).toISOString(),
            coordinates: { lat: 17.783, lng: 83.383 },
        },
        {
            id: 'sensor-03',
            location: 'Port Area Drainage Canal',
            waterLevel: 5.5,
            status: 'High',
            lastReading: new Date(Date.now() - 3600 * 1000 * 0.15).toISOString(),
            coordinates: { lat: 17.695, lng: 83.276 },
        },
        {
            id: 'sensor-04',
            location: 'Meghadri Gedda Reservoir',
            waterLevel: 8.9,
            status: 'Critical',
            lastReading: new Date(Date.now() - 3600 * 1000 * 0.05).toISOString(),
            coordinates: { lat: 17.76, lng: 83.24 },
        }
    ];
}

async function getWeatherForecast(): Promise<WeatherData> {
    // Mock weather data for Visakhapatnam
    const today = new Date();
    return {
        current: {
            temperature: 31,
            feelsLike: 35,
            precipitation: 65,
            windSpeed: 15,
            condition: 'Rain',
        },
        forecast: [
            { day: format(today, 'EEE'), high: 32, low: 27, condition: 'Thunderstorm' },
            { day: format(addDays(today, 1), 'EEE'), high: 31, low: 26, condition: 'Rain' },
            { day: format(addDays(today, 2), 'EEE'), high: 30, low: 26, condition: 'PartlyCloudy' },
            { day: format(addDays(today, 3), 'EEE'), high: 33, low: 27, condition: 'Sunny' },
            { day: format(addDays(today, 4), 'EEE'), high: 32, low: 28, condition: 'PartlyCloudy' },
        ],
    };
}


export default async function DashboardPage() {
  const alerts = await getFloodAlerts();
  const sensors = await getSensorReadings();
  const weather = await getWeatherForecast();

  return (
    <div className="flex flex-col h-screen bg-background text-foreground">
      <header className="p-4 border-b flex-shrink-0 bg-card">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-lg">
              <Waves className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-primary">
              FloodWatch Dashboard
            </h1>
          </div>
          <nav>
            <Button asChild variant="outline">
              <Link href="/dashboard/login"><LogOut className="mr-2"/> Sign Out</Link>
            </Button>
          </nav>
        </div>
      </header>
      <div className="flex-grow overflow-hidden">
        <Dashboard alerts={alerts} sensors={sensors} weather={weather} />
      </div>
    </div>
  );
}
