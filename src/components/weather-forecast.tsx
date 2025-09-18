'use client';
import type { WeatherData, WeatherCondition } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Sun, Cloud, CloudRain, CloudSun, Zap, Wind, Droplets } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Thermometer } from 'lucide-react';


interface WeatherForecastProps {
    weather: WeatherData;
}

const weatherIcons: Record<WeatherCondition, React.ElementType> = {
    Sunny: Sun,
    PartlyCloudy: CloudSun,
    Cloudy: Cloud,
    Rain: CloudRain,
    Thunderstorm: Zap,
};

const weatherColors: Record<WeatherCondition, string> = {
    Sunny: 'text-yellow-500',
    PartlyCloudy: 'text-yellow-400',
    Cloudy: 'text-gray-400',
    Rain: 'text-blue-400',
    Thunderstorm: 'text-purple-400',
}

export default function WeatherForecast({ weather }: WeatherForecastProps) {
    const { current, forecast } = weather;
    const CurrentIcon = weatherIcons[current.condition];

    return (
        <div className="h-full flex flex-col bg-card border-l">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                    <Cloud className="w-5 h-5"/>
                    <span>Weather Forecast</span>
                </CardTitle>
                 <p className="text-sm text-muted-foreground">Visakhapatnam</p>
            </CardHeader>
            <ScrollArea className="flex-1">
                <div className="px-4 pb-4 space-y-6">
                    {/* Current Weather */}
                    <Card className="p-4 bg-secondary/50">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Now</p>
                                <p className="text-5xl font-bold">{current.temperature}°C</p>
                                <p className="text-xs text-muted-foreground">Feels like {current.feelsLike}°C</p>
                            </div>
                            <CurrentIcon className={cn("w-16 h-16", weatherColors[current.condition])} />
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                            <div className="flex items-center gap-2">
                                <Droplets className="w-4 h-4 text-blue-400"/>
                                <span>{current.precipitation}%</span>
                            </div>
                             <div className="flex items-center gap-2">
                                <Wind className="w-4 h-4 text-gray-400"/>
                                <span>{current.windSpeed} km/h</span>
                            </div>
                        </div>
                    </Card>
                    
                    {/* 5-Day Forecast */}
                    <div>
                        <h3 className="text-sm font-semibold mb-2 px-1 text-muted-foreground">5-Day Forecast</h3>
                         <div className="space-y-2">
                            {forecast.map((day, index) => {
                                const DayIcon = weatherIcons[day.condition];
                                return (
                                <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/50">
                                    <p className="font-semibold w-10">{day.day}</p>
                                    <DayIcon className={cn("w-6 h-6", weatherColors[day.condition])} />
                                    <div className="flex items-center gap-1 text-sm">
                                        <p className="text-foreground font-medium">{day.high}°</p>
                                        <p className="text-muted-foreground">{day.low}°</p>
                                    </div>
                                </div>
                            )})}
                        </div>
                    </div>
                </div>
            </ScrollArea>
        </div>
    )
}
