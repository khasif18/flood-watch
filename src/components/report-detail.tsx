'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { getSummary, getAudioSummary } from '@/app/actions';
import type { FloodAlert, Severity } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock, Zap, Bot, CheckCircle, XCircle, AlertTriangle, Camera, Volume2, Loader, Map } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import Image from 'next/image';

interface ReportDetailProps {
  alert: FloodAlert;
  onBack: () => void;
  onGetDirections: () => void;
}

const severityClasses: Record<Severity, string> = {
  Critical: 'bg-destructive text-destructive-foreground',
  High: 'bg-accent text-accent-foreground',
  Medium: 'bg-yellow-500 text-black',
  Low: 'bg-primary/80 text-primary-foreground',
};

const verificationStatusConfig = {
    true: {
        icon: <CheckCircle className="w-5 h-5 text-green-500" />,
        text: 'Verified Report',
        className: 'text-green-600 dark:text-green-400',
    },
    false: {
        icon: <XCircle className="w-5 h-5 text-red-500" />,
        text: 'Unverified Report',
        className: 'text-red-600 dark:text-red-400',
    },
    default: {
        icon: <AlertTriangle className="w-5 h-5 text-amber-500" />,
        text: 'Verification Pending',
        className: 'text-amber-600 dark:text-amber-400',
    }
}


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full bg-primary/90 hover:bg-primary">
      <Zap className="mr-2 h-4 w-4" />
      {pending ? 'Summarizing...' : 'Summarize with AI'}
    </Button>
  );
}

export default function ReportDetail({ alert, onBack, onGetDirections }: ReportDetailProps) {
  const initialState = { message: null, summary: null };
  const [state, dispatch] = useActionState(getSummary, initialState);
  
  const [audioState, setAudioState] = useState<{
    isLoading: boolean;
    error: string | null;
    audioDataUri: string | null;
  }>({ isLoading: false, error: null, audioDataUri: null });


  const handlePlayBriefing = async () => {
    setAudioState({ isLoading: true, error: null, audioDataUri: null });
    const result = await getAudioSummary({
        location: alert.location,
        severity: alert.severity,
        verificationReason: alert.verificationReason || 'Not available',
        report: alert.report || 'No description provided',
    });

    if (result.audioDataUri) {
        setAudioState({ isLoading: false, error: null, audioDataUri: result.audioDataUri });
        const audio = new Audio(result.audioDataUri);
        audio.play();
    } else {
        setAudioState({ isLoading: false, error: result.message, audioDataUri: null });
    }
  };


  const verification = verificationStatusConfig[alert.verified as keyof typeof verificationStatusConfig] || verificationStatusConfig.default;

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-6">
        <Button variant="ghost" onClick={onBack} className="mb-2 -ml-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to all alerts
        </Button>
        
        <Card className="overflow-hidden">
          <CardHeader>
            <div className="flex justify-between items-start gap-2">
              <CardTitle className="text-xl">{alert.location}</CardTitle>
              <Badge className={cn('capitalize', severityClasses[alert.severity])}>
                {alert.severity}
              </Badge>
            </div>
            <div className="flex items-center text-sm text-muted-foreground gap-2 pt-2">
              <Clock className="h-4 w-4" />
              <span>{format(new Date(alert.time), "PPPp")}</span>
            </div>
             <div className={cn("flex items-center gap-2 text-sm font-semibold", verification.className)}>
                {verification.icon}
                <span>{verification.text}</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
                <Button
                    onClick={handlePlayBriefing}
                    disabled={audioState.isLoading}
                    variant="outline"
                >
                    {audioState.isLoading ? (
                    <Loader className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                    <Volume2 className="mr-2 h-4 w-4" />
                    )}
                    Briefing
                </Button>
                 <Button onClick={onGetDirections}>
                    <Map className="mr-2 h-4 w-4" />
                    Get Directions
                </Button>
            </div>
            {audioState.error && (
              <p className="mt-2 text-sm text-destructive text-center">{audioState.error}</p>
            )}

            <Separator />
            
            <div>
                <h3 className="font-semibold mb-2 text-foreground">AI Verification Analysis</h3>
                <p className="text-sm text-muted-foreground italic">"{alert.verificationReason || 'AI analysis pending.'}"</p>
            </div>
            <Separator />
            <div>
                <h3 className="font-semibold mb-2 text-foreground">Full Report</h3>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{alert.report || "No description provided."}</p>
            </div>
            {alert.photoUrl && (
                <div>
                    <h3 className="font-semibold mb-2 text-foreground flex items-center gap-2"><Camera /> Submitted Photo</h3>
                    <div className="relative aspect-video w-full rounded-lg overflow-hidden border">
                        <Image src={alert.photoUrl} alt="Submitted flood report photo" fill style={{ objectFit: 'cover' }}/>
                    </div>
                </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bot />
              AI Text Summary
            </CardTitle>
            <CardDescription>
              Use generative AI to get a quick text summary of the full report.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={dispatch}>
              <input type="hidden" name="report" value={alert.report} />
              <SubmitButton />
            </form>

            {state.summary && (
              <>
                <Separator className="my-4" />
                 <Alert>
                  <Bot className="h-4 w-4" />
                  <AlertTitle>AI Generated Summary</AlertTitle>
                  <AlertDescription>
                    {state.summary}
                  </AlertDescription>
                </Alert>
              </>
            )}
            
            {state.message && (
               <p className="mt-2 text-sm text-destructive">{state.message}</p>
            )}

          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  );
}
