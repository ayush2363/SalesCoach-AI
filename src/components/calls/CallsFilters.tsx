'use client';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, X, Filter } from 'lucide-react';

export interface CallFilters {
  repId: string;
  dateRange: string;
  scoreRange: string;
  search: string;
}

export interface TeamMember {
  id: string;
  name: string;
}

interface CallsFiltersProps {
  filters: CallFilters;
  onFilterChange: (filters: CallFilters) => void;
  teamMembers?: TeamMember[];
  showRepFilter?: boolean;
}

export function CallsFilters({
  filters,
  onFilterChange,
  teamMembers = [],
  showRepFilter = false,
}: CallsFiltersProps) {
  const hasActiveFilters =
    filters.repId !== 'all' ||
    filters.dateRange !== 'all' ||
    filters.scoreRange !== 'all' ||
    filters.search !== '';

  const clearFilters = () => {
    onFilterChange({
      repId: 'all',
      dateRange: 'all',
      scoreRange: 'all',
      search: '',
    });
  };

  return (
    <div className="bg-white rounded-lg border p-4 space-y-4">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Filter className="h-4 w-4" />
        <span className="font-medium">Filters</span>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-7 px-2 text-xs text-gray-500 hover:text-gray-700"
          >
            <X className="h-3 w-3 mr-1" />
            Clear all
          </Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search calls..."
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            className="pl-10 bg-gray-50 border-gray-200 focus:bg-white"
          />
        </div>

        {/* Rep Filter - Only show for team view */}
        {showRepFilter && teamMembers.length > 0 && (
          <Select
            value={filters.repId}
            onValueChange={(value) => onFilterChange({ ...filters, repId: value })}
          >
            <SelectTrigger className="w-full sm:w-[180px] bg-gray-50 border-gray-200">
              <SelectValue placeholder="All Reps" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Reps</SelectItem>
              {teamMembers.map((member) => (
                <SelectItem key={member.id} value={member.id}>
                  {member.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Date Range Filter */}
        <Select
          value={filters.dateRange}
          onValueChange={(value) => onFilterChange({ ...filters, dateRange: value })}
        >
          <SelectTrigger className="w-full sm:w-[150px] bg-gray-50 border-gray-200">
            <SelectValue placeholder="Date Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="7d">Last 7 Days</SelectItem>
            <SelectItem value="30d">Last 30 Days</SelectItem>
            <SelectItem value="90d">Last 90 Days</SelectItem>
          </SelectContent>
        </Select>

        {/* Score Range Filter */}
        <Select
          value={filters.scoreRange}
          onValueChange={(value) => onFilterChange({ ...filters, scoreRange: value })}
        >
          <SelectTrigger className="w-full sm:w-[150px] bg-gray-50 border-gray-200">
            <SelectValue placeholder="All Scores" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Scores</SelectItem>
            <SelectItem value="excellent">Excellent (80+)</SelectItem>
            <SelectItem value="good">Good (60-79)</SelectItem>
            <SelectItem value="fair">Fair (40-59)</SelectItem>
            <SelectItem value="poor">Needs Work (&lt;40)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
