import Link from 'next/link';
import { ScoreBadge } from './ScoreBadge';
import { ReAnalyzeButton } from './ReAnalyzeButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  User,
  Calendar,
  Clock,
  Building2,
  Share2,
  MoreHorizontal,
} from 'lucide-react';
import type { Call } from '@/types';

interface CallDetailHeaderProps {
  call: Call;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  if (mins >= 60) {
    const hours = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    return `${hours}h ${remainingMins}m`;
  }
  return `${mins} min`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function CallDetailHeader({ call }: CallDetailHeaderProps) {
  return (
    <div className="space-y-4">
      {/* Back link */}
      <Link
        href="/dashboard/calls"
        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 transition-colors group"
      >
        <ArrowLeft className="h-4 w-4 mr-1 group-hover:-translate-x-1 transition-transform" />
        Back to Calls
      </Link>

      {/* Main header */}
      <div className="bg-white rounded-xl border p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          {/* Left side - Call info */}
          <div className="space-y-4">
            {/* Title */}
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{call.title}</h1>
              {call.prospect && (
                <p className="text-gray-500 mt-1">
                  {call.prospect.name}
                  {call.prospect.role && ` • ${call.prospect.role}`}
                </p>
              )}
            </div>

            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1.5">
                <User className="h-4 w-4 text-gray-400" />
                <span>Rep: {call.repName}</span>
              </div>
              {call.prospect?.company && (
                <div className="flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-gray-400" />
                  <span>{call.prospect.company}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span>{formatDate(call.date)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-gray-400" />
                <span>{formatDuration(call.duration)}</span>
              </div>
            </div>

            {/* Tags */}
            {call.tags && call.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {call.tags.map((tag, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-gray-100 text-gray-700 hover:bg-gray-200"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Right side - Score and actions */}
          <div className="flex flex-col items-end gap-4">
            <ScoreBadge score={call.score} size="lg" showLabel />
            <div className="flex items-center gap-2">
              <ReAnalyzeButton callId={call.id} />
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="icon" className="h-9 w-9">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
