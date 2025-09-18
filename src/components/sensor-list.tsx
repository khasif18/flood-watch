'use client';
import type { WaterLevelSensor } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Waves, TrendingUp, TrendingDown, AlertTriangle, ShieldCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

interface SensorListProps {
    sensors: WaterLevelSensor[];
}

const statusConfig = {
    Normal: { icon: ShieldCheck, color: 'text-green-500', bgColor: 'bg-green-500/10' },
    Elevated: { icon: TrendingUp, color: 'text-yellow-500', bgColor: 'bg-yellow-500/10' },
    High: { icon: AlertTriangle, color: 'text-orange-500', bgColor: 'bg-orange-500/10' },
    Critical: { icon: Waves, color: 'text-red-500', bgColor: 'bg-red-500/10' },
}

export default function SensorList({ sensors }: SensorListProps) {
  const [timeAgos, setTimeAgos] = useState<Record<string, string>>({});

  useEffect(() => {
    const newTimeAgos: Record<string, string> = {};
    sensors.forEach(sensor => {
      newTimeAgos[sensor.id] = formatDistanceToNow(new Date(sensor.lastReading), { addSuffix: true });
    });
    setTimeAgos(newTimeAgos);
  }, [sensors]);

    return (
        <div className="h-full flex flex-col bg-card border-t">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Waves className="w-5 h-5 text-primary"/>
                    <span>Water Level Sensors</span>
                </CardTitle>
            </CardHeader>
            <ScrollArea className="flex-1">
                <div className="px-4 pb-4 space-y-3">
                    {sensors.map(sensor => {
                        const config = statusConfig[sensor.status];
                        const Icon = config.icon;
                        return (
                            <Card key={sensor.id} className={cn("p-4", config.bgColor)}>
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <Icon className={cn("w-6 h-6", config.color)} />
                                        <div>
                                            <p className="font-semibold">{sensor.location}</p>
                                            <p className={cn("text-sm font-bold", config.color)}>{sensor.waterLevel} ft - {sensor.status}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                       <p className="text-xs text-muted-foreground">{timeAgos[sensor.id] || '...'}</p>
                                    </div>
                                </div>
                            </Card>
                        )
                    })}
                </div>
            </ScrollArea>
        </div>
    )
}
