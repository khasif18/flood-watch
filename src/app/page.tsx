import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Waves, Siren, Megaphone, FileText } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Welcome to FloodWatch',
  description: 'Sign in to report a flood or view the rescue dashboard.',
};

export default function SignInPage() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-background p-4 overflow-hidden">
      <div className="animated-background">
        <div className="line"></div>
        <div className="line"></div>
        <div className="line"></div>
        <div className="line"></div>
        <div className="line"></div>
        <div className="line"></div>
      </div>
      <div className="text-center mb-12 z-10">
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto w-full z-10">
        <Card className="hover:shadow-2xl transition-shadow duration-300 float bg-card/80 backdrop-blur-sm">
          <CardHeader className="items-center text-center">
            <div className="p-3 rounded-full bg-secondary mb-2">
                <Siren className="w-8 h-8 text-secondary-foreground" />
            </div>
            <CardTitle>For Rescue Teams</CardTitle>
            <CardDescription>Access the real-time dashboard to monitor alerts and coordinate response efforts.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/dashboard/login">Sign In to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-2xl transition-shadow duration-300 float bg-card/80 backdrop-blur-sm" style={{animationDelay: '3s'}}>
          <CardHeader className="items-center text-center">
             <div className="p-3 rounded-full bg-secondary mb-2">
                <Megaphone className="w-8 h-8 text-secondary-foreground" />
            </div>
            <CardTitle>For Citizens</CardTitle>
            <CardDescription>Report a flooding incident in your area to alert the rescue authorities immediately.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" variant="outline">
              <Link href="/report/login">Report a Flood</Link>
            </Button>
          </CardContent>
        </Card>

         <Card className="hover:shadow-2xl transition-shadow duration-300 float bg-card/80 backdrop-blur-sm md:col-span-1" style={{animationDelay: '1.5s'}}>
          <CardHeader className="items-center text-center">
             <div className="p-3 rounded-full bg-secondary mb-2">
                <FileText className="w-8 h-8 text-secondary-foreground" />
            </div>
            <CardTitle>Project Case Study</CardTitle>
            <CardDescription>Learn about the architecture and development of the FloodWatch application.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" variant="secondary">
              <Link href="/case-study">View Study</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
       <footer className="absolute bottom-4 text-center p-4 w-full text-xs text-muted-foreground z-10">
        Emergency Contacts: Visakhapatnam Flood Relief Hotline: 1800-123-4567 | Police: 100 | Ambulance: 108
      </footer>
    </main>
  );
}
