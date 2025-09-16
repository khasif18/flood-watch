'use client';

import type { FloodAlert } from '@/lib/types';
import type { Filters } from './dashboard-client';
import FilterControls from './filter-controls';
import ReportCard from './report-card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ReportListProps {
  alerts: FloodAlert[];
  filters: Filters;
  onSetFilters: (filters: Filters) => void;
  onSelectAlert: (id: string) => void;
}

export default function ReportList({ alerts, filters, onSetFilters, onSelectAlert }: ReportListProps) {
  return (
    <div className="flex flex-col h-full">
      <FilterControls filters={filters} onSetFilters={onSetFilters} />
      <ScrollArea className="flex-grow">
        <div className="p-4 space-y-3">
          {alerts.length > 0 ? (
            alerts.map(alert => (
              <ReportCard key={alert.id} alert={alert} onSelect={() => onSelectAlert(alert.id)} />
            ))
          ) : (
            <div className="text-center text-muted-foreground pt-10 px-4">
              <p className="font-medium">No Alerts Found</p>
              <p className="text-sm">Try adjusting your search or filter settings.</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
