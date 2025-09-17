'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { getSummary } from '@/app/actions';
import type { FloodAlert, Severity } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock, Zap, Bot } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface ReportDetailProps {
  alert: FloodAlert;
  onBack: () => void;
}

const severityClasses: Record<Severity, string> = {
  Critical: 'bg-destructive text-destructive-foreground',
  High: 'bg-accent text-accent-foreground',
  Medium: 'bg-yellow-500 text-black',
  Low: 'bg-primary/80 text-primary-foreground',
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full bg-primary/90 hover:bg-primary">
      <Zap className="mr-2 h-4 w-4" />
      {pending ? 'Summarizing...' : 'Summarize with AI'}
    </Button>
  );
}

export default function ReportDetail({ alert, onBack }: ReportDetailProps) {
  const initialState = { message: null, summary: null };
  const [state, dispatch] = useActionState(getSummary, initialState);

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
          </CardHeader>
          <CardContent>
            <h3 className="font-semibold mb-2 text-foreground">Full Report</h3>
            <p className="text-sm whitespace-pre-wrap leading-relaxed">{alert.report}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bot />
              AI Summary
            </CardTitle>
            <CardDescription>
              Use generative AI to get a quick summary of the full report.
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
