'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { MapPin, WifiOff } from 'lucide-react';
import dynamic from 'next/dynamic';

type Coords = { lat: number; lng: number };

export default function ReportForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [severity, setSeverity] = useState('Low');
  const [notes, setNotes] = useState('');
  const [liveCoords, setLiveCoords] = useState<Coords | null>(null);
  const [locationStatus, setLocationStatus] = useState('');
  const [isOnline, setIsOnline] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const { toast } = useToast();

  const Map = useRef(
    dynamic(() => import('./report-form-map'), {
      ssr: false,
      loading: () => <div className="h-48 bg-muted rounded-md flex items-center justify-center"><p>Loading map...</p></div>,
    })
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    if(typeof window !== 'undefined') {
        setIsOnline(navigator.onLine);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Geolocation is not supported by your browser.');
      return;
    }

    setLocationStatus('Locating...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const coords = { lat: latitude, lng: longitude };
        setLiveCoords(coords);
        setLocation(`Live Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
        setLocationStatus(`Location captured: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        setShowMap(true);
      },
      (error) => {
        setLocationStatus(`Error: ${error.message}`);
      }
    );
  };

  const handleCancelLocation = () => {
    setLiveCoords(null);
    setLocation('');
    setLocationStatus('');
    setShowMap(false);
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOnline) {
      toast({
        variant: 'destructive',
        title: 'You are offline',
        description: 'Please connect to the internet to submit your report.',
      });
      return;
    }
    
    if(!location) {
        toast({
          variant: 'destructive',
          title: 'Location is required',
          description: 'Please enter a location or use your live location.',
        });
        return;
    }

    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    console.log({
      id: Date.now().toString(),
      name,
      email,
      phone,
      location,
      severity,
      notes,
      coordinates: liveCoords,
      timestamp: new Date().toISOString(),
    });

    toast({
      title: 'Report Submitted',
      description: 'Thank you for helping keep your community safe.',
    });

    // Reset form
    setName('');
    setEmail('');
    setPhone('');
    setLocation('');
    setSeverity('Low');
    setNotes('');
    setLiveCoords(null);
    setLocationStatus('');
    setShowMap(false);
    setIsSubmitting(false);
  };
  
  const MapComponent = Map.current;

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Report a Flood</CardTitle>
        <CardDescription>
          Fill out the form below to report a flooding incident in Visakhapatnam.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!isOnline && (
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-destructive p-3 bg-destructive/10 rounded-md">
                <WifiOff className="h-4 w-4" />
                You appear to be offline. Please reconnect to submit a report.
            </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                placeholder="e.g., John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="e.g., 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </div>
           <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="e.g., john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location / Landmark *</Label>
            <Input
              id="location"
              placeholder="e.g., Near RTC Complex, MVP Colony"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              disabled={!!liveCoords}
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {!liveCoords && (
              <Button type="button" onClick={handleUseLocation}>
                <MapPin className="mr-2 h-4 w-4" /> Use My Live Location
              </Button>
            )}
            {liveCoords && (
                <Button type="button" variant="outline" onClick={handleCancelLocation}>Cancel</Button>
            )}
            <p className="text-sm text-muted-foreground flex-1 min-w-full sm:min-w-fit">{locationStatus}</p>
          </div>

          {showMap && liveCoords && (
            <div className="h-48 rounded-lg overflow-hidden border">
                <MapComponent coords={liveCoords} />
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="severity">Severity of Flooding *</Label>
            <Select value={severity} onValueChange={setSeverity} required>
              <SelectTrigger id="severity">
                <SelectValue placeholder="Select severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              placeholder="e.g., Water is knee-deep, traffic is blocked"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <Button type="submit" className="w-full" disabled={!isOnline || isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit Report'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
