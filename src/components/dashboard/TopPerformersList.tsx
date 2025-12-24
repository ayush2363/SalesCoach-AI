import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Trophy, TrendingUp, TrendingDown } from 'lucide-react';

interface Performer {
  id: string;
  name: string;
  avgScore: number;
  avatar: string | null;
  trend?: string;
}

interface TopPerformersListProps {
  performers: Performer[];
  maxItems?: number;
}

export function TopPerformersList({ performers, maxItems = 5 }: TopPerformersListProps) {
  const displayedPerformers = performers
    .sort((a, b) => b.avgScore - a.avgScore)
    .slice(0, maxItems);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-lg font-semibold">Top Performers</CardTitle>
          <p className="text-sm text-muted-foreground">By average score</p>
        </div>
        <div className="w-8 h-8 rounded-lg bg-yellow-50 flex items-center justify-center">
          <Trophy className="h-4 w-4 text-yellow-600" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayedPerformers.map((performer, index) => {
            const initials = performer.name
              .split(' ')
              .map(n => n[0])
              .join('')
              .toUpperCase();

            const trendValue = performer.trend ? parseFloat(performer.trend) : null;

            return (
              <div
                key={performer.id}
                className={cn(
                  'flex items-center justify-between p-2 rounded-lg transition-colors',
                  index === 0 && 'bg-gradient-to-r from-yellow-50 to-orange-50'
                )}
              >
                <div className="flex items-center gap-3">
                  {/* Rank */}
                  <div className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold',
                    index === 0 ? 'bg-yellow-400 text-yellow-900' :
                    index === 1 ? 'bg-gray-300 text-gray-700' :
                    index === 2 ? 'bg-orange-300 text-orange-800' :
                    'bg-gray-100 text-gray-600'
                  )}>
                    {index + 1}
                  </div>

                  {/* Avatar */}
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={performer.avatar ?? undefined} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xs">
                      {initials}
                    </AvatarFallback>
                  </Avatar>

                  {/* Name & Trend */}
                  <div>
                    <p className="text-sm font-medium text-gray-900">{performer.name}</p>
                    {trendValue !== null && (
                      <div className={cn(
                        'flex items-center gap-1 text-xs',
                        trendValue > 0 ? 'text-green-600' : trendValue < 0 ? 'text-red-600' : 'text-gray-500'
                      )}>
                        {trendValue > 0 ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : trendValue < 0 ? (
                          <TrendingDown className="h-3 w-3" />
                        ) : null}
                        <span>{performer.trend}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Score */}
                <Badge
                  variant="outline"
                  className={cn(
                    'font-semibold',
                    performer.avgScore >= 80
                      ? 'bg-green-50 text-green-700 border-green-200'
                      : performer.avgScore >= 70
                      ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                      : 'bg-gray-50 text-gray-700 border-gray-200'
                  )}
                >
                  {performer.avgScore}
                </Badge>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
