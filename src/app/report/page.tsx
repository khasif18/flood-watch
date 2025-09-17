import ReportForm from '@/components/report-form';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Waves } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Report a Flood | FloodWatch',
  description: 'Submit a new flood report to alert rescue teams.',
};

export default function ReportPage() {
  return (
    <>
      <header className="p-4 border-b">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-primary rounded-lg">
                <Waves className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold text-primary">FloodWatch Report</h1>
          </div>
          <nav>
            <Button asChild variant="ghost">
              <Link href="/">Back to Home</Link>
            </Button>
          </nav>
        </div>
      </header>
      <main className="container mx-auto p-4 md:p-8">
        <ReportForm />
      </main>
      <footer className="text-center p-4 mt-8 text-xs text-muted-foreground">
        Emergency Contacts: Visakhapatnam Flood Relief Hotline: 1800-123-4567 | Police: 100 | Ambulance: 108
      </footer>
    </>
  );
}
