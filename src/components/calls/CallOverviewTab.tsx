import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  HelpCircle,
  Clock,
  Mic,
  TrendingUp,
  FileText,
} from 'lucide-react';
import type { Call, CallMetrics, ScoreBreakdown } from '@/types';

interface CallOverviewTabProps {
  call: Call;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Metrics Grid Component
function MetricsGrid({ metrics }: { metrics: CallMetrics }) {
  const items = [
    {
      label: 'Talk Ratio',
      value: `${metrics.talkRatio}%`,
      ideal: '40-60%',
      isGood: metrics.talkRatio >= 40 && metrics.talkRatio <= 60,
      icon: MessageSquare,
    },
    {
      label: 'Questions Asked',
      value: metrics.questionCount.toString(),
      ideal: '8+ questions',
      isGood: metrics.questionCount >= 8,
      icon: HelpCircle,
    },
    {
      label: 'Longest Monologue',
      value: formatDuration(metrics.longestMonologue),
      ideal: '< 2 min',
      isGood: metrics.longestMonologue < 120,
      icon: Clock,
    },
    {
      label: 'Filler Words',
      value: metrics.fillerWordCount.toString(),
      ideal: '< 10',
      isGood: metrics.fillerWordCount < 10,
      icon: Mic,
    },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-blue-600" />
          Call Metrics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  'w-8 h-8 rounded-lg flex items-center justify-center',
                  item.isGood ? 'bg-green-100' : 'bg-yellow-100'
                )}>
                  <item.icon className={cn(
                    'h-4 w-4',
                    item.isGood ? 'text-green-600' : 'text-yellow-600'
                  )} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.label}</p>
                  <p className="text-xs text-gray-500">Ideal: {item.ideal}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold text-gray-900">{item.value}</span>
                {item.isGood ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Score Breakdown Component
function ScoreBreakdownDisplay({ breakdown }: { breakdown: ScoreBreakdown }) {
  const categories = [
    { key: 'discovery', label: 'Discovery & Questioning', weight: 25 },
    { key: 'talkRatio', label: 'Talk Ratio', weight: 20 },
    { key: 'objectionHandling', label: 'Objection Handling', weight: 20 },
    { key: 'nextSteps', label: 'Next Steps', weight: 15 },
    { key: 'rapport', label: 'Rapport Building', weight: 10 },
    { key: 'technicalAccuracy', label: 'Technical Accuracy', weight: 10 },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    if (score >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Score Breakdown</CardTitle>
          <Badge variant="outline" className="text-lg font-bold px-3 py-1">
            {breakdown.overall}/100
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {categories.map((cat) => {
            const categoryData = breakdown.categories[cat.key as keyof typeof breakdown.categories];
            const score = categoryData?.score || 0;

            return (
              <div key={cat.key} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700">
                    {cat.label}
                    <span className="text-gray-400 ml-1">({cat.weight}%)</span>
                  </span>
                  <span className={cn(
                    'font-semibold',
                    score >= 80 ? 'text-green-600' :
                    score >= 60 ? 'text-yellow-600' :
                    score >= 40 ? 'text-orange-600' : 'text-red-600'
                  )}>
                    {score}
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all', getScoreColor(score))}
                    style={{ width: `${score}%` }}
                  />
                </div>
                {categoryData?.reasoning && (
                  <p className="text-xs text-gray-500">{categoryData.reasoning}</p>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export function CallOverviewTab({ call }: CallOverviewTabProps) {
  return (
    <div className="space-y-6">
      {/* AI Summary */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            AI Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 leading-relaxed">{call.summary}</p>
        </CardContent>
      </Card>

      {/* Two column layout */}
      <div className="grid gap-6 lg:grid-cols-2">
        <MetricsGrid metrics={call.metrics} />
        <ScoreBreakdownDisplay breakdown={call.scoreBreakdown} />
      </div>

      {/* Sentiment & Engagement */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Engagement Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-gray-50">
              <p className="text-sm text-gray-500 mb-1">Sentiment</p>
              <div className="flex items-center gap-2">
                <span className={cn(
                  'w-3 h-3 rounded-full',
                  call.metrics.sentiment === 'positive' ? 'bg-green-500' :
                  call.metrics.sentiment === 'neutral' ? 'bg-yellow-500' : 'bg-red-500'
                )} />
                <span className="font-medium capitalize">{call.metrics.sentiment}</span>
              </div>
            </div>
            <div className="p-4 rounded-lg bg-gray-50">
              <p className="text-sm text-gray-500 mb-1">Engagement Score</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-gray-900">
                  {call.metrics.engagementScore}
                </span>
                <span className="text-gray-500">/100</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
