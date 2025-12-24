import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScoreBadge } from './ScoreBadge';
import { cn } from '@/lib/utils';
import { Phone, Clock, Calendar, User } from 'lucide-react';
import type { Call } from '@/types';

interface CallCardProps {
  call: Call;
  variant?: 'default' | 'compact';
  currentUserId?: string;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins >= 60) {
    const hours = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    return `${hours}h ${remainingMins}m`;
  }
  return `${mins}m ${secs}s`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function CallCard({ call, variant = 'default', currentUserId }: CallCardProps) {
  const isOwnCall = currentUserId && call.userId === currentUserId;
  const displayName = isOwnCall ? 'You' : call.repName;
  const repInitials = isOwnCall
    ? 'Y'
    : call.repName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase();

  if (variant === 'compact') {
    return (
      <Link href={`/dashboard/calls/${call.id}`}>
        <Card className="hover:bg-gray-50 hover:shadow-md transition-all cursor-pointer border-l-4 border-l-transparent hover:border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <Phone className="h-5 w-5 text-blue-600" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">{call.title}</h3>
                  <p className="text-sm text-gray-500 truncate">
                    {call.prospect.company} • {formatDate(call.date)}
                  </p>
                </div>
              </div>
              <ScoreBadge score={call.score} size="md" />
            </div>
          </CardContent>
        </Card>
      </Link>
    );
  }

  return (
    <Link href={`/dashboard/calls/${call.id}`}>
      <Card className="hover:bg-gray-50 hover:shadow-md transition-all cursor-pointer group">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            {/* Left side */}
            <div className="space-y-3 min-w-0 flex-1">
              {/* Title & Company */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                  <Phone className="h-5 w-5 text-white" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                    {call.title}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {call.prospect.name} • {call.prospect.company}
                  </p>
                </div>
              </div>

              {/* Meta info */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1.5">
                  <Avatar className="h-5 w-5">
                    <AvatarFallback className={cn(
                      "text-xs",
                      isOwnCall ? "bg-blue-100 text-blue-600" : "bg-gray-200 text-gray-600"
                    )}>
                      {repInitials}
                    </AvatarFallback>
                  </Avatar>
                  <span className={isOwnCall ? "text-blue-600 font-medium" : ""}>{displayName}</span>
                </div>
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
                  {call.tags.slice(0, 3).map((tag, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600"
                    >
                      {tag}
                    </Badge>
                  ))}
                  {call.tags.length > 3 && (
                    <Badge variant="secondary" className="text-xs bg-gray-100 text-gray-500">
                      +{call.tags.length - 3}
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {/* Right side - Score */}
            <div className="flex-shrink-0">
              <ScoreBadge score={call.score} size="lg" showLabel />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
