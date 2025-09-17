import Dashboard from '@/app/dashboard';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Waves, LogOut } from 'lucide-react';

export default function DashboardPage() {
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
        <Dashboard />
      </div>
    </div>
  );
}
