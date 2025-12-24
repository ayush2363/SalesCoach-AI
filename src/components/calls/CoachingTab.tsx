import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Target,
  BookOpen,
  Eye,
  ClipboardList,
  Sparkles,
  Quote,
} from 'lucide-react';
import type { CoachingFeedback } from '@/types';

interface CoachingTabProps {
  coaching: CoachingFeedback;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Strength Card Component
function StrengthCard({
  strength,
}: {
  strength: {
    title: string;
    description: string;
    quote?: string;
    timestamp?: number;
  };
}) {
  return (
    <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50/50 hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
          </div>
          <div className="space-y-2 flex-1">
            <h4 className="font-semibold text-gray-900">{strength.title}</h4>
            <p className="text-sm text-gray-600 leading-relaxed">
              {strength.description}
            </p>
            {strength.quote && (
              <div className="flex items-start gap-2 mt-3 p-3 bg-white/70 rounded-lg border border-green-100">
                <Quote className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm italic text-gray-700">&quot;{strength.quote}&quot;</p>
                  {strength.timestamp !== undefined && (
                    <span className="text-xs text-gray-500 font-mono mt-1 block">
                      at {formatTime(strength.timestamp)}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Improvement Card Component
function ImprovementCard({
  improvement,
}: {
  improvement: {
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
    quote?: string;
    timestamp?: number;
    suggestion: string;
  };
}) {
  const priorityConfig = {
    high: {
      color: 'border-red-200 bg-gradient-to-br from-red-50 to-orange-50/50',
      badge: 'bg-red-100 text-red-700 border-red-200',
      icon: 'text-red-600',
    },
    medium: {
      color: 'border-yellow-200 bg-gradient-to-br from-yellow-50 to-amber-50/50',
      badge: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      icon: 'text-yellow-600',
    },
    low: {
      color: 'border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50/50',
      badge: 'bg-blue-100 text-blue-700 border-blue-200',
      icon: 'text-blue-600',
    },
  };

  const config = priorityConfig[improvement.priority];

  return (
    <Card className={cn(config.color, 'hover:shadow-md transition-shadow')}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/50 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className={cn('h-5 w-5', config.icon)} />
          </div>
          <div className="space-y-2 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-semibold text-gray-900">{improvement.title}</h4>
              <Badge variant="outline" className={cn('text-xs', config.badge)}>
                {improvement.priority.toUpperCase()}
              </Badge>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              {improvement.description}
            </p>
            {improvement.timestamp !== undefined && (
              <span className="text-xs text-gray-500 font-mono">
                at {formatTime(improvement.timestamp)}
              </span>
            )}
            <div className="flex items-start gap-2 mt-3 p-3 bg-white/70 rounded-lg border border-gray-100">
              <Lightbulb className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-gray-700">
                <strong className="text-gray-900">Tip:</strong> {improvement.suggestion}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Action Items Component
function ActionItemsList({
  items,
}: {
  items: { task: string; type: 'practice' | 'review' | 'study'; resource?: string }[];
}) {
  const typeConfig = {
    practice: { icon: Target, color: 'text-blue-600', bg: 'bg-blue-100' },
    review: { icon: Eye, color: 'text-purple-600', bg: 'bg-purple-100' },
    study: { icon: BookOpen, color: 'text-green-600', bg: 'bg-green-100' },
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-blue-600" />
          Action Items
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {items.map((item, index) => {
            const config = typeConfig[item.type];
            const Icon = config.icon;

            return (
              <div
                key={index}
                className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="w-5 h-5 rounded border-2 border-gray-300 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700">{item.task}</p>
                  {item.resource && (
                    <p className="text-xs text-gray-500 mt-1">
                      Resource: {item.resource}
                    </p>
                  )}
                </div>
                <Badge
                  variant="outline"
                  className={cn('text-xs flex items-center gap-1', config.bg, config.color)}
                >
                  <Icon className="h-3 w-3" />
                  {item.type}
                </Badge>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export function CoachingTab({ coaching }: CoachingTabProps) {
  return (
    <div className="space-y-6">
      {/* AI Summary */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50/50 border-blue-100">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-600" />
            AI Coaching Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 leading-relaxed">{coaching.summary}</p>
        </CardContent>
      </Card>

      {/* Strengths */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-green-600" />
          Strengths ({coaching.strengths.length})
        </h3>
        <div className="grid gap-4">
          {coaching.strengths.map((strength, index) => (
            <StrengthCard key={index} strength={strength} />
          ))}
        </div>
      </div>

      {/* Improvements */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-yellow-600" />
          Areas to Improve ({coaching.improvements.length})
        </h3>
        <div className="grid gap-4">
          {coaching.improvements.map((improvement, index) => (
            <ImprovementCard key={index} improvement={improvement} />
          ))}
        </div>
      </div>

      {/* Action Items */}
      {coaching.actionItems && coaching.actionItems.length > 0 && (
        <ActionItemsList items={coaching.actionItems} />
      )}
    </div>
  );
}
