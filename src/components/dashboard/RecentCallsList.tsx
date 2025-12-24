import Link from 'next/link';
import { CallCard } from '@/components/calls/CallCard';
import { Button } from '@/components/ui/button';
import { ArrowRight, Phone } from 'lucide-react';
import type { Call } from '@/types';

interface RecentCallsListProps {
  calls: Call[];
  showViewAll?: boolean;
  maxItems?: number;
}

export function RecentCallsList({
  calls,
  showViewAll = true,
  maxItems = 5,
}: RecentCallsListProps) {
  const displayedCalls = calls.slice(0, maxItems);

  if (displayedCalls.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Recent Calls</h2>
        </div>
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <Phone className="h-6 w-6 text-gray-400" />
          </div>
          <h3 className="text-sm font-medium text-gray-900 mb-1">No calls yet</h3>
          <p className="text-sm text-gray-500 mb-4">
            Upload your first call to get started with AI analysis
          </p>
          <Button size="sm">
            Upload Call
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Recent Calls</h2>
        {showViewAll && (
          <Link href="/dashboard/calls">
            <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 group">
              View All
              <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        )}
      </div>
      <div className="space-y-3">
        {displayedCalls.map((call) => (
          <CallCard key={call.id} call={call} variant="compact" />
        ))}
      </div>
    </div>
  );
}
