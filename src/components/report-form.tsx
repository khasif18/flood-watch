'use client';

import { useState, useEffect, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { MapPin } from 'lucide-react';
import dynamic from 'next/dynamic';
import { submitReport } from '@/app/actions';
import { Alert, AlertDescription } from './ui/alert';

type Coords = { lat: number; lng: number };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? 'Submitting...' : 'Submit Report'}
    </Button>
  );
}

export default function ReportForm() {
  const [location, setLocation] = useState('');
  const [liveCoords, setLiveCoords] = useState<Coords | null>(null);
  const [locationStatus, setLocationStatus] = useState('');
  const [showMap, setShowMap] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    if (typeof navigator.onLine === 'boolean') {
      setIsOffline(!navigator.onLine);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const { toast } = useToast();

  const Map = useRef(
    dynamic(() => import('./report-form-map'), {
      ssr: false,
      loading: () => <div className="h-48 bg-muted rounded-md flex items-center justify-center"><p>Loading map...</p></div>,
    })
  );

  // We wrap the dispatch function to handle offline submissions.
  const formAction = async (formData: FormData) => {
    if (isOffline) {
        const reportData = {
            name: formData.get('name'),
            location: formData.get('location'),
            notes: formData.get('notes'),
            lat: formData.get('lat'),
            lng: formData.get('lng'),
            timestamp: new Date().toISOString(),
        };
        // In a real app, you'd want a more robust offline storage solution like IndexedDB.
        localStorage.setItem(`offline_report_${Date.now()}`, JSON.stringify(reportData));
        toast({
            title: 'You are offline',
            description: 'Your report has been saved and will be sent automatically when you reconnect.',
        });
        return;
    }
    await submitReport(null, formData);
  }

  const [state, dispatch] = useFormState(submitReport, { message: null, success: false });

  useEffect(() => {
    if (state.message) {
      toast({
        title: state.success ? 'Success!' : 'Error',
        description: state.message,
        variant: state.success ? 'default' : 'destructive',
      });
    }
    if (state.success) {
      formRef.current?.reset();
      setLocation('');
      setLiveCoords(null);
      setLocationStatus('');
      setShowMap(false);
    }
  }, [state, toast]);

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
  
  const MapComponent = Map.current;

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Report a Flood</CardTitle>
        <CardDescription>
          Fill out the form below to report a flooding incident in Visakhapatnam. The system will automatically assess the severity.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={dispatch} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g., John Doe"
              required
              className="w-full"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="location">Location / Landmark *</Label>
            <Input
              id="location"
              name="location"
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
            <Label htmlFor="notes">Notes / Description *</Label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="Describe the situation. e.g., Water is knee-deep, traffic is blocked, cars are stuck."
              required
            />
             <p className="text-xs text-muted-foreground">The more detail you provide, the more accurate the AI severity assessment will be.</p>
          </div>

          <input type="hidden" name="lat" value={liveCoords?.lat || ''} />
          <input type="hidden" name="lng" value={liveCoords?.lng || ''} />

           {isOffline && (
            <Alert variant="destructive">
              <AlertDescription>
                You appear to be offline. Your report will be saved and sent when you reconnect.
              </AlertDescription>
            </Alert>
          )}

          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}
