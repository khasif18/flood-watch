import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Waves, Siren } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Welcome to FloodWatch',
  description: 'Sign in to report a flood or view the rescue dashboard.',
};

export default function SignInPage() {
  return (
    <main className="flex items-center justify-center min-h-screen bg-background p-4">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary rounded-lg">
                <Waves className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-primary">
                FloodWatch
            </h1>
        </div>
        <p className="text-lg text-muted-foreground">Your partner in flood monitoring and response in Visakhapatnam.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto w-full">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="items-center text-center">
            <div className="p-3 rounded-full bg-secondary mb-2">
                <Siren className="w-8 h-8 text-secondary-foreground" />
            </div>
            <CardTitle>For Rescue Teams</CardTitle>
            <CardDescription>Access the real-time dashboard to monitor alerts and coordinate response efforts.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/dashboard">Sign In to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="items-center text-center">
             <div className="p-3 rounded-full bg-secondary mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-megaphone text-secondary-foreground"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>
            </div>
            <CardTitle>For Citizens</CardTitle>
            <CardDescription>Report a flooding incident in your area to alert the rescue authorities immediately.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" variant="outline">
              <Link href="/report">Submit a Flood Report</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
       <footer className="absolute bottom-4 text-center p-4 w-full text-xs text-muted-foreground">
        Emergency Contacts: Visakhapatnam Flood Relief Hotline: 1800-123-4567 | Police: 100 | Ambulance: 108
      </footer>
    </main>
  );
}
