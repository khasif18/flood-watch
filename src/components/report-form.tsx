'use client';

import { useState, useEffect, useRef, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { MapPin, Camera, X, Video, RefreshCw } from 'lucide-react';
import dynamic from 'next/dynamic';
import { submitReport } from '@/app/actions';
import { Alert, AlertTitle, AlertDescription } from './ui/alert';
import Image from 'next/image';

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
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoData, setPhotoData] = useState<string | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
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

  const [state, dispatch] = useActionState(submitReport, { message: null, success: false, errors: undefined });

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };

    getCameraPermission();

    // Cleanup function
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [toast]);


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
      setPhotoPreview(null);
      setPhotoData(null);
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

  const handleCapturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        context?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPhotoPreview(dataUrl);
        setPhotoData(dataUrl);
    }
  };
  
  const MapComponent = Map.current;

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Report a Flood</CardTitle>
        <CardDescription>
          Fill out the form to report a flooding incident. Our AI system will analyze your report and an optional photo to verify and assess the severity.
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
            <Label htmlFor="notes">Notes / Description</Label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="Describe the situation. e.g., Water is knee-deep, traffic is blocked, cars are stuck."
            />
             <p className="text-xs text-muted-foreground">The more detail you provide, the more accurate the AI severity assessment will be.</p>
          </div>

          <div className="space-y-4">
            <Label>Add a Photo (Optional)</Label>
            <div className="p-4 border-2 border-dashed rounded-lg">
              {!photoPreview && hasCameraPermission === true && (
                  <div className="space-y-4">
                      <div className="relative aspect-video w-full rounded-md overflow-hidden bg-black">
                          <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                      </div>
                      <Button type="button" onClick={handleCapturePhoto} className="w-full">
                          <Camera className="mr-2 h-4 w-4" /> Capture Photo
                      </Button>
                  </div>
              )}
              {photoPreview && (
                  <div className="space-y-4">
                      <div className="relative aspect-video w-full rounded-md overflow-hidden border">
                          <Image src={photoPreview} alt="Flood preview" layout="fill" objectFit="cover" />
                      </div>
                      <Button type="button" variant="outline" onClick={() => setPhotoPreview(null)} className="w-full">
                          <RefreshCw className="mr-2 h-4 w-4" /> Retake Photo
                      </Button>
                  </div>
              )}
               {hasCameraPermission === false && (
                    <Alert variant="destructive">
                      <Video className="h-4 w-4"/>
                      <AlertTitle>Camera Access Required</AlertTitle>
                      <AlertDescription>
                        Please allow camera access in your browser settings to add a photo.
                      </AlertDescription>
                    </Alert>
                )}
                 {hasCameraPermission === null && (
                    <div className="flex items-center justify-center h-32">
                        <p className="text-muted-foreground">Requesting camera permission...</p>
                    </div>
                 )}
            </div>
            <p className="text-xs text-muted-foreground">A photo greatly helps in verifying the report.</p>
          </div>
          <canvas ref={canvasRef} className="hidden" />

          <input type="hidden" name="lat" value={liveCoords?.lat || ''} />
          <input type="hidden" name="lng" value={liveCoords?.lng || ''} />
          <input type="hidden" name="photo" value={photoData || ''} />

           {isOffline && (
            <Alert variant="destructive">
              <AlertDescription>
                You appear to be offline. Your report will be sent when you reconnect.
              </AlertDescription>
            </Alert>
          )}

          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}
