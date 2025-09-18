import Dashboard from '@/app/dashboard';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Waves, LogOut } from 'lucide-react';
import { collection, getDocs, orderBy, Timestamp, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { FloodAlert, WaterLevelSensor } from '@/lib/types';


async function getFloodAlerts(): Promise<FloodAlert[]> {
  const alertsCol = collection(db, 'flood-alerts');
  const q = query(alertsCol, orderBy('time', 'desc'));
  const alertSnapshot = await getDocs(q);
  const alerts: FloodAlert[] = alertSnapshot.docs.map(doc => {
    const data = doc.data();
    // Firestore timestamp needs to be converted to a string.
    const time = (data.time as Timestamp).toDate().toISOString();
    return {
      id: doc.id,
      location: data.location,
      severity: data.severity,
      report: data.report,
      coordinates: data.coordinates,
      time: time,
      verified: data.verified,
      verificationReason: data.verificationReason,
      photoUrl: data.photoUrl,
    };
  });
  return alerts;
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


export default async function DashboardPage() {
  const alerts = await getFloodAlerts();
  const sensors = await getSensorReadings();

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
        <Dashboard alerts={alerts} sensors={sensors} />
      </div>
    </div>
  );
}
