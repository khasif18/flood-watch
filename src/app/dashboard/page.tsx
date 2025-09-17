import Dashboard from '@/app/dashboard';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Waves, LogOut } from 'lucide-react';
import { collection, getDocs, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { FloodAlert } from '@/lib/types';


async function getFloodAlerts(): Promise<FloodAlert[]> {
  const alertsCol = collection(db, 'flood-alerts');
  const alertSnapshot = await getDocs(alertsCol);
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
    };
  });
  // Sort by time descending
  return alerts.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
}


export default async function DashboardPage() {
  const alerts = await getFloodAlerts();

  return (
    <div className="flex flex-col h-screen">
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
              <Link href="/"><LogOut className="mr-2"/> Sign Out</Link>
            </Button>
          </nav>
        </div>
      </header>
      <div className="flex-grow overflow-hidden">
        <Dashboard alerts={alerts} />
      </div>
    </div>
  );
}
