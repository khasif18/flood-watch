import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Bot, Database, Globe, Smartphone, BarChart, AlertTriangle, ShieldCheck, Waves } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Case Study: FloodWatch',
  description: 'A deep dive into the FloodWatch project, its architecture, and features.',
};

export default function CaseStudyPage() {
  return (
    <div className="bg-background text-foreground min-h-screen">
      <header className="p-4 border-b sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-primary rounded-lg">
                <Waves className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold text-primary">FloodWatch Case Study</h1>
          </div>
          <nav>
            <Button asChild variant="ghost">
              <Link href="/"><ArrowLeft className="mr-2"/> Back to Home</Link>
            </Button>
          </nav>
        </div>
      </header>
      
      <main className="container mx-auto p-4 md:p-8 space-y-12">
        
        <section className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-primary mb-4">FloodWatch: A Deep Dive</h1>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                An analysis of a modern, AI-powered platform for real-time flood monitoring and emergency response coordination, built with Next.js, Firebase, and Google's Genkit.
            </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="text-center">
                <CardHeader>
                    <CardTitle className="text-sm text-muted-foreground">Framework</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="font-bold text-lg">Next.js</p>
                </CardContent>
            </Card>
             <Card className="text-center">
                <CardHeader>
                    <CardTitle className="text-sm text-muted-foreground">Styling</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="font-bold text-lg">Tailwind & shadcn/ui</p>
                </CardContent>
            </Card>
             <Card className="text-center">
                <CardHeader>
                    <CardTitle className="text-sm text-muted-foreground">Backend & DB</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="font-bold text-lg">Firebase</p>
                </CardContent>
            </Card>
             <Card className="text-center">
                <CardHeader>
                    <CardTitle className="text-sm text-muted-foreground">AI Integration</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="font-bold text-lg">Genkit</p>
                </CardContent>
            </Card>
        </div>

        <section>
            <Card>
                <CardHeader>
                    <CardTitle>Project Overview</CardTitle>
                    <CardDescription>The core mission of FloodWatch is to reduce the risk to life and property by providing timely, accurate, and actionable flood alerts. The platform serves two primary user groups: citizens, who can report incidents, and rescue teams, who use a centralized dashboard to monitor and respond to these alerts.</CardDescription>
                </CardHeader>
            </Card>
        </section>

        <section>
            <h2 className="text-2xl font-bold mb-6 text-center">Key Features</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex-row items-center gap-4 space-y-0">
                        <Smartphone className="w-8 h-8 text-primary"/>
                        <CardTitle>Citizen Reporting</CardTitle>
                    </CardHeader>
                    <CardContent>A mobile-friendly form allows citizens to quickly submit flood reports, including their location (via GPS or manual selection) and an optional photo for verification.</CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex-row items-center gap-4 space-y-0">
                        <BarChart className="w-8 h-8 text-primary"/>
                        <CardTitle>Real-Time Dashboard</CardTitle>
                    </CardHeader>
                    <CardContent>Rescue teams have access to a dashboard that displays incoming alerts, water level sensor data, and weather forecasts in real-time, powered by Firebase.</CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex-row items-center gap-4 space-y-0">
                        <Bot className="w-8 h-8 text-primary"/>
                        <CardTitle>AI-Powered Analysis</CardTitle>
                    </CardHeader>
                    <CardContent>Submitted reports are processed by a Genkit AI flow that analyzes text and images to predict severity, verify authenticity against nearby reports, and generate audio briefings.</CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex-row items-center gap-4 space-y-0">
                        <Globe className="w-8 h-8 text-primary"/>
                        <CardTitle>Interactive GIS Mapping</CardTitle>
                    </CardHeader>
                    <CardContent>All alerts and sensors are plotted on an interactive Leaflet map, giving a clear geographical overview of the situation. Includes routing for rescue teams.</CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex-row items-center gap-4 space-y-0">
                        <Database className="w-8 h-8 text-primary"/>
                        <CardTitle>Asynchronous Processing</CardTitle>
                    </CardHeader>
                    <CardContent>To ensure a fast user experience, AI analysis is handled as a "fire-and-forget" background task, allowing users to submit reports instantly without waiting.</CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex-row items-center gap-4 space-y-0">
                        <ShieldCheck className="w-8 h-8 text-green-500"/>
                        <CardTitle>Report Verification</CardTitle>
                    </CardHeader>
                    <CardContent>The AI uses a tool to search for nearby reports in the database, cross-referencing information to increase the confidence of its verification assessment.</CardContent>
                </Card>
            </div>
        </section>

        <section>
            <h2 className="text-2xl font-bold mb-6 text-center">Challenges & Solutions</h2>
             <Card>
                <CardHeader>
                    <AlertTriangle className="w-6 h-6 text-accent mb-2"/>
                    <CardTitle>Challenge: Map Component Re-initialization</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="font-semibold">Problem:</p>
                    <p className="mb-4 text-muted-foreground">The most persistent issue was the "Map container is already initialized" error. This occurred because the React component tree would re-render, causing the `react-leaflet` library to try and create a new map instance on a DOM element that was already managed by a previous instance.</p>
                    <p className="font-semibold">Solution:</p>
                    <p className="text-muted-foreground">After several attempts using library-specific solutions, the most robust fix was to abandon the `react-leaflet` wrapper components. We directly used the core `leaflet` library inside `useEffect` and `useRef` hooks. This gave us full, imperative control over the map's lifecycle, ensuring we manually created the map instance only once and cleaned it up properly on component unmount. This pattern completely resolved the lifecycle conflicts.</p>
                </CardContent>
                <CardFooter>
                  <Badge variant="outline">Key Takeaway: For libraries with their own DOM state, direct lifecycle management in `useEffect` is often more reliable than React wrappers.</Badge>
                </CardFooter>
            </Card>
        </section>
        
        <section>
            <h2 className="text-2xl font-bold mb-6 text-center">Future Enhancements</h2>
             <ul className="list-disc list-inside space-y-2 max-w-2xl mx-auto text-muted-foreground">
                <li><span className="font-semibold text-foreground">User Authentication:</span> Implement a full authentication system using Firebase Auth for both citizens and rescue team members.</li>
                <li><span className="font-semibold text-foreground">Advanced AI Tools:</span> Equip the AI with more tools, such as the ability to dispatch alerts via SMS or email, or to query real-time traffic APIs.</li>
                <li><span className="font-semibold text-foreground">Offline-First Reporting:</span> Fully implement IndexedDB storage to allow citizens to write and save reports while offline, which then automatically sync when connectivity is restored.</li>
                <li><span className="font-semibold text-foreground">Historical Data Analysis:</span> Create a new dashboard section for analyzing historical flood data to identify patterns and high-risk zones.</li>
            </ul>
        </section>

      </main>
      <footer className="text-center p-4 mt-8 border-t">
         <p className="text-sm text-muted-foreground">This case study was generated to document the development process of the FloodWatch app.</p>
      </footer>
    </div>
  );
}
