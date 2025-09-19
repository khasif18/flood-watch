'use client';

import type { FloodAlert } from '@/lib/types';
import type { Filters } from './dashboard-client';
import FilterControls from './filter-controls';
import ReportCard from './report-card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from './ui/skeleton';

interface ReportListProps {
  alerts: FloodAlert[];
  filters: Filters;
  onSetFilters: (filters: Filters) => void;
  onSelectAlert: (id: string) => void;
  isLoading: boolean;
}

function ReportListSkeleton() {
    return (
        <div className="p-4 space-y-3">
            {[...Array(5)].map((_, i) => (
                <div key={i} className="p-4 border rounded-lg">
                    <Skeleton className="h-5 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            ))}
        </div>
    )
}

export default function ReportList({ alerts, filters, onSetFilters, onSelectAlert, isLoading }: ReportListProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">Active Alerts</h2>
        <p className="text-sm text-muted-foreground">
            {isLoading ? 'Loading...' : `${alerts.length} alerts matching your filters.`}
        </p>
      </div>
      <FilterControls filters={filters} onSetFilters={onSetFilters} />
      <ScrollArea className="flex-grow">
        {isLoading ? (
            <ReportListSkeleton />
        ) : alerts.length > 0 ? (
            <div className="p-4 space-y-3">
                {alerts.map(alert => (
                <ReportCard key={alert.id} alert={alert} onSelect={() => onSelectAlert(alert.id)} />
                ))}
            </div>
        ) : (
            <div className="text-center text-muted-foreground pt-10 px-4">
                <p className="font-medium">No Alerts Found</p>
                <p className="text-sm">Try adjusting your search or filter settings.</p>
            </div>
        )}
      </ScrollArea>
    </div>
  );
}
