import { floodAlerts } from '@/lib/data';
import DashboardClient from '@/components/dashboard-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FloodWatch Dashboard',
  description: 'Real-time flood alert monitoring and response coordination.',
};

export default function Dashboard() {
  return (
    <main className="h-screen w-screen bg-background text-foreground overflow-hidden">
      <div className="flex h-full">
        <DashboardClient alerts={floodAlerts} />
      </div>
    </main>
  );
}
