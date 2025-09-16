'use client';

import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter } from 'lucide-react';
import type { Filters } from './dashboard-client';
import type { Severity } from '@/lib/types';

interface FilterControlsProps {
  filters: Filters;
  onSetFilters: (filters: Filters) => void;
}

const severityLevels: (Severity | 'All')[] = ['All', 'Low', 'Medium', 'High', 'Critical'];

export default function FilterControls({ filters, onSetFilters }: FilterControlsProps) {
  return (
    <div className="p-4 border-b bg-card space-y-4 sticky top-0 z-10">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by location..."
          className="pl-10 bg-background"
          value={filters.search}
          onChange={(e) => onSetFilters({ ...filters, search: e.target.value })}
        />
      </div>
      <div className="flex items-center gap-3">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">Filter by</span>
        <Select
          value={filters.severity}
          onValueChange={(value: Severity | 'All') => onSetFilters({ ...filters, severity: value })}
        >
          <SelectTrigger className="w-full bg-background">
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            {severityLevels.map(level => (
              <SelectItem key={level} value={level}>{level}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
