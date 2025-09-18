'use client';

import { useState, useEffect, useRef } from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { MapPin, Camera, X, RefreshCw, Video, VideoOff, Edit } from 'lucide-react';
import dynamic from 'next/dynamic';
import { submitReport } from '@/app/actions';
import { Alert, AlertTitle, AlertDescription } from './ui/alert';
import Image from 'next/image';

type Coords = { lat: number; lng: number };

function SubmitButton({ isOffline }: { isOffline: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending || isOffline}>
      {pending ? 'Submitting...' : 'Submit Report'}
    </Button>
  );
}

export default function ReportForm() {
  const [location, setLocation] = useState('');
  const [coords, setCoords] = useState<Coords>({ lat: 17.6868, lng: 83.2185 }); // Default to Vizag
  const [locationStatus, setLocationStatus] = useState('');
  const [showMap, setShowMap] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoData, setPhotoData] = useState<string | null>(null);
  const [isManualMapSelection, setIsManualMapSelection] = useState(false);
  
  const formRef = useRef<HTMLFormElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [isOffline, setIsOffline] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isCameraLive, setIsCameraLive] = useState(false);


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

  const initialState = { message: null, success: false, errors: undefined };
  const [state, dispatch] = useActionState(submitReport, initialState);


  const clearForm = () => {
      formRef.current?.reset();
      setLocation('');
      setCoords({ lat: 17.6868, lng: 83.2185 });
      setLocationStatus('');
      setShowMap(false);
      clearPhoto();
      setIsManualMapSelection(false);
  }

  useEffect(() => {
    if (!state) return;
    // This effect handles both online and offline submissions.
    if (state.message) {
      toast({
        title: state.success ? 'Success!' : 'Error',
        description: state.message,
        variant: state.success ? 'default' : 'destructive',
      });
    }
    if (state.success) {
      clearForm();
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
        const newCoords = { lat: latitude, lng: longitude };
        setCoords(newCoords);
        setLocation(`Live Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
        setLocationStatus(`Location captured.`);
        setShowMap(true);
        setIsManualMapSelection(false);
      },
      (error) => {
        setLocationStatus(`Error: ${error.message}`);
      }
    );
  };

  const handleManualSelect = () => {
      setShowMap(true);
      setIsManualMapSelection(true);
      setLocationStatus('Click on the map to set location.');
      setLocation('Manual Selection');
  }

  const handleCoordsChange = (newCoords: { lat: number, lng: number }) => {
      setCoords(newCoords);
      setLocation(`Manual Location (${newCoords.lat.toFixed(4)}, ${newCoords.lng.toFixed(4)})`);
      setLocationStatus('Location pinned. You can drag the marker to adjust.');
  }

  const handleCancelLocation = () => {
    setCoords({ lat: 17.6868, lng: 83.2185 });
    setLocation('');
    setLocationStatus('');
    setShowMap(false);
    setIsManualMapSelection(false);
  };
  
  const startCamera = () => {
    setIsCameraLive(true);
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraLive(false);
  }

  useEffect(() => {
    let stream: MediaStream;
    const getCameraPermission = async () => {
        if (!isCameraLive || !videoRef.current) return;
        
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setHasCameraPermission(true);
        } catch (err) {
            console.error("Error accessing camera: ", err);
            setHasCameraPermission(false);
            stopCamera();
            toast({
                variant: 'destructive',
                title: 'Camera Access Denied',
                description: 'Please enable camera permissions in your browser settings.'
            });
        }
    };

    getCameraPermission();

    return () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    };
  }, [isCameraLive, toast]);

  const handleCapture = () => {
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
      stopCamera();
    }
  };

  const clearPhoto = () => {
    setPhotoPreview(null);
    setPhotoData(null);
    stopCamera();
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
              disabled={showMap}
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {!showMap && (
              <>
                <Button type="button" onClick={handleUseLocation}>
                  <MapPin className="mr-2 h-4 w-4" /> Use My Live Location
                </Button>
                 <Button type="button" variant="outline" onClick={handleManualSelect}>
                  <Edit className="mr-2 h-4 w-4" /> Select Location on Map
                </Button>
              </>
            )}
            {showMap && (
                <Button type="button" variant="outline" onClick={handleCancelLocation}>Cancel Location</Button>
            )}
            <p className="text-sm text-muted-foreground flex-1 min-w-full sm:min-w-fit">{locationStatus}</p>
          </div>

          {showMap && coords && (
            <div className="h-64 rounded-lg overflow-hidden border">
                <MapComponent coords={coords} onCoordsChange={handleCoordsChange} isManualSelection={isManualMapSelection} />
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
            <div className="p-4 border-2 border-dashed rounded-lg space-y-4">
              {photoPreview ? (
                <>
                  <div className="relative aspect-video w-full rounded-md overflow-hidden border">
                    <Image src={photoPreview} alt="Flood preview" fill style={{ objectFit: 'cover' }} />
                  </div>
                  <Button type="button" variant="outline" onClick={clearPhoto} className="w-full">
                    <X className="mr-2 h-4 w-4" /> Clear Photo
                  </Button>
                </>
              ) : isCameraLive ? (
                <>
                  <video ref={videoRef} className="w-full aspect-video rounded-md bg-black" autoPlay playsInline muted />
                  <Button type="button" onClick={handleCapture} className="w-full">
                    <Camera className="mr-2 h-4 w-4" /> Capture Photo
                  </Button>
                   <Button type="button" variant="ghost" onClick={stopCamera} className="w-full">
                    <VideoOff className="mr-2 h-4 w-4" /> Close Camera
                  </Button>
                </>
              ) : (
                <>
                  <Button type="button" variant="outline" className="w-full" onClick={startCamera}>
                    <Video className="mr-2 h-4 w-4" /> Open Camera
                  </Button>
                  {hasCameraPermission === false && (
                    <Alert variant="destructive">
                      <AlertDescription>
                        Camera access was denied. Please enable it in your browser settings.
                      </AlertDescription>
                    </Alert>
                  )}
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground">A photo greatly helps in verifying the report.</p>
          </div>
          <canvas ref={canvasRef} className="hidden"></canvas>


          <input type="hidden" name="lat" value={coords?.lat || ''} />
          <input type="hidden" name="lng" value={coords?.lng || ''} />
          <input type="hidden" name="photo" value={photoData || ''} />
          <input type="hidden" name="isOffline" value={isOffline.toString()} />

           {isOffline && (
            <Alert>
              <AlertDescription>
                You appear to be offline. Your report will be saved and sent when you reconnect.
              </AlertDescription>
            </Alert>
          )}

          <SubmitButton isOffline={isOffline}/>
        </form>
      </CardContent>
    </Card>
  );
}
