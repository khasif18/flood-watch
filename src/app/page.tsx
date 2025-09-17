import { floodAlerts } from '@/lib/data';
import DashboardClient from '@/components/dashboard-client';
import type { Metadata } from 'next';
import { memo } from 'react';

export const metadata: Metadata = {
  title: 'FloodWatch Dashboard',
  description: 'Real-time flood alert monitoring and response coordination.',
};

const MemoizedDashboardClient = memo(DashboardClient);

export default function Home() {
  return (
    <main className="h-screen w-screen bg-background text-foreground overflow-hidden">
      <div className="flex h-full">
        <MemoizedDashboardClient alerts={floodAlerts} />
      </div>
    </main>
  );
}
