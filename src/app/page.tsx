import { floodAlerts } from '@/lib/data';
import DashboardClient from '@/components/dashboard-client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FloodWatch Dashboard',
  description: 'Real-time flood alert monitoring and response coordination.',
};

export default function Home() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  return (
    <main className="h-screen w-screen bg-background text-foreground overflow-hidden">
      <div className="flex h-full">
        {apiKey ? (
          <DashboardClient alerts={floodAlerts} apiKey={apiKey} />
        ) : (
          <div className="flex w-full h-full items-center justify-center p-8">
            <Card className="max-w-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="text-destructive" />
                  Configuration Needed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  To display the map, you need to provide a Google Maps API key.
                  Please create a file named{' '}
                  <code className="bg-muted px-1 py-0.5 rounded">.env.local</code>{' '}
                  in the root of your project and add the following line:
                </p>
                <pre className="mt-4 p-2 bg-muted rounded text-sm overflow-x-auto">
                  <code>
                    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="YOUR_API_KEY_HERE"
                  </code>
                </pre>
                 <p className="mt-2 text-sm text-muted-foreground">
                  You can also provide a map ID for custom styling:
                </p>
                 <pre className="mt-2 p-2 bg-muted rounded text-sm overflow-x-auto">
                  <code>
                    NEXT_PUBLIC_GOOGLE_MAP_ID="YOUR_MAP_ID_HERE"
                  </code>
                </pre>
                <p className="mt-4 text-sm text-muted-foreground">
                  Make sure the API key has permissions for the Maps JavaScript
                  API.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}
