'use client';

import type { FloodAlert, Severity } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

interface ReportCardProps {
  alert: FloodAlert;
  onSelect: () => void;
}

const severityClasses: Record<Severity, string> = {
  Critical: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  High: 'bg-accent text-accent-foreground hover:bg-accent/90',
  Medium: 'bg-yellow-500 text-black hover:bg-yellow-500/90',
  Low: 'bg-primary/80 text-primary-foreground hover:bg-primary/70',
};

export default function ReportCard({ alert, onSelect }: ReportCardProps) {
  const [timeAgo, setTimeAgo] = useState('');

  useEffect(() => {
    // This runs only on the client, after hydration
    setTimeAgo(formatDistanceToNow(new Date(alert.time), { addSuffix: true }));
  }, [alert.time]);

  return (
    <Card onClick={onSelect} className="cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="text-lg">{alert.location}</CardTitle>
          <Badge
            className={cn('capitalize transition-colors', severityClasses[alert.severity])}
          >
            {alert.severity}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {timeAgo ? (
          <div className="flex items-center text-sm text-muted-foreground gap-2">
            <Clock className="h-4 w-4" />
            <span>{timeAgo}</span>
          </div>
        ) : (
          <div className="flex items-center text-sm text-muted-foreground gap-2">
             <Clock className="h-4 w-4" />
             <span>...</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
