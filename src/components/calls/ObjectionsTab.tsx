'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  XCircle,
  MinusCircle,
  DollarSign,
  Clock,
  Users,
  UserCheck,
  HelpCircle,
  MoreHorizontal,
  Quote,
  MessageSquare,
} from 'lucide-react';
import type { Objection, ObjectionType, ObjectionHandling } from '@/types';

interface ObjectionsTabProps {
  objections: Objection[];
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const objectionTypeConfig: Record<
  string,
  { label: string; icon: typeof DollarSign; color: string; bg: string }
> = {
  pricing: {
    label: 'Pricing',
    icon: DollarSign,
    color: 'text-emerald-600',
    bg: 'bg-emerald-100',
  },
  timeline: {
    label: 'Timeline',
    icon: Clock,
    color: 'text-blue-600',
    bg: 'bg-blue-100',
  },
  timing: {
    label: 'Timing',
    icon: Clock,
    color: 'text-blue-600',
    bg: 'bg-blue-100',
  },
  competition: {
    label: 'Competition',
    icon: Users,
    color: 'text-purple-600',
    bg: 'bg-purple-100',
  },
  authority: {
    label: 'Authority',
    icon: UserCheck,
    color: 'text-orange-600',
    bg: 'bg-orange-100',
  },
  need: {
    label: 'Need',
    icon: HelpCircle,
    color: 'text-pink-600',
    bg: 'bg-pink-100',
  },
  trust: {
    label: 'Trust',
    icon: ShieldAlert,
    color: 'text-amber-600',
    bg: 'bg-amber-100',
  },
  other: {
    label: 'Other',
    icon: MoreHorizontal,
    color: 'text-gray-600',
    bg: 'bg-gray-100',
  },
};

// Fallback config for unknown types
const defaultTypeConfig = objectionTypeConfig.other;

const handlingConfig: Record<
  string,
  { label: string; icon: typeof CheckCircle2; color: string; bg: string; border: string }
> = {
  well: {
    label: 'Handled Well',
    icon: CheckCircle2,
    color: 'text-green-700',
    bg: 'bg-green-50',
    border: 'border-green-200',
  },
  partially: {
    label: 'Partially Addressed',
    icon: MinusCircle,
    color: 'text-yellow-700',
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
  },
  partial: {
    label: 'Partially Addressed',
    icon: MinusCircle,
    color: 'text-yellow-700',
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
  },
  poorly: {
    label: 'Poorly Handled',
    icon: AlertCircle,
    color: 'text-orange-700',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
  },
  poor: {
    label: 'Poorly Handled',
    icon: AlertCircle,
    color: 'text-orange-700',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
  },
  not_addressed: {
    label: 'Not Addressed',
    icon: XCircle,
    color: 'text-red-700',
    bg: 'bg-red-50',
    border: 'border-red-200',
  },
};

// Fallback config for unknown handling
const defaultHandlingConfig = handlingConfig.not_addressed;

function ObjectionCard({ objection }: { objection: Objection }) {
  const typeConfig = objectionTypeConfig[objection.type] || defaultTypeConfig;
  const handleConfig = handlingConfig[objection.handling] || defaultHandlingConfig;
  const TypeIcon = typeConfig.icon;
  const HandleIcon = handleConfig.icon;

  return (
    <Card className={cn('hover:shadow-md transition-shadow', handleConfig.border)}>
      <CardContent className="p-4">
        <div className="flex flex-col gap-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', typeConfig.bg)}>
                <TypeIcon className={cn('h-5 w-5', typeConfig.color)} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={cn('text-xs', typeConfig.bg, typeConfig.color)}>
                    {typeConfig.label}
                  </Badge>
                  {objection.timestamp !== undefined && (
                    <span className="text-xs text-gray-500 font-mono">
                      at {formatTime(objection.timestamp)}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Badge
              variant="outline"
              className={cn('flex items-center gap-1', handleConfig.bg, handleConfig.color, handleConfig.border)}
            >
              <HandleIcon className="h-3.5 w-3.5" />
              {handleConfig.label}
            </Badge>
          </div>

          {/* Objection Text */}
          <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
            <Quote className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-gray-700 italic">&quot;{objection.text}&quot;</p>
          </div>

          {/* Rep Response */}
          {objection.repResponse && (
            <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg border border-blue-100">
              <MessageSquare className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-medium text-blue-700 mb-1">Rep&apos;s Response:</p>
                <p className="text-sm text-blue-800">&quot;{objection.repResponse}&quot;</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ObjectionsSummary({ objections }: { objections: Objection[] }) {
  const handledWell = objections.filter((o) => o.handling === 'well').length;
  const partial = objections.filter((o) => o.handling === 'partially' || o.handling === 'partial').length;
  const poor = objections.filter((o) => o.handling === 'poorly' || o.handling === 'poor').length;
  const notAddressed = objections.filter((o) => o.handling === 'not_addressed' || !handlingConfig[o.handling]).length;

  const total = objections.length;
  const handlingRate = total > 0 ? Math.round(((handledWell + partial) / total) * 100) : 0;

  const stats = [
    { label: 'Handled Well', count: handledWell, config: handlingConfig.well },
    { label: 'Partial', count: partial, config: handlingConfig.partially },
    { label: 'Poor', count: poor, config: handlingConfig.poorly },
    { label: 'Not Addressed', count: notAddressed, config: handlingConfig.not_addressed },
  ];

  return (
    <Card className="bg-gradient-to-br from-gray-50 to-slate-50/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-gray-600" />
          Objection Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {/* Total */}
          <div className="p-4 rounded-lg bg-white border border-gray-200">
            <p className="text-sm text-gray-500 mb-1">Total</p>
            <p className="text-2xl font-bold text-gray-900">{total}</p>
          </div>

          {/* Stats */}
          {stats.map((stat) => {
            const Icon = stat.config.icon;
            return (
              <div
                key={stat.label}
                className={cn('p-4 rounded-lg border', stat.config.bg, stat.config.border)}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <Icon className={cn('h-4 w-4', stat.config.color)} />
                  <p className={cn('text-sm', stat.config.color)}>{stat.label}</p>
                </div>
                <p className={cn('text-2xl font-bold', stat.config.color)}>{stat.count}</p>
              </div>
            );
          })}
        </div>

        {/* Handling Rate */}
        <div className="mt-4 p-4 rounded-lg bg-white border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Objection Handling Rate</p>
            <p className="text-lg font-semibold text-gray-900">{handlingRate}%</p>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all',
                handlingRate >= 80 ? 'bg-green-500' :
                handlingRate >= 60 ? 'bg-yellow-500' :
                handlingRate >= 40 ? 'bg-orange-500' : 'bg-red-500'
              )}
              style={{ width: `${handlingRate}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Percentage of objections handled well or partially addressed
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function ObjectionsTab({ objections }: ObjectionsTabProps) {
  // Group objections by type
  const groupedObjections = objections.reduce((acc, obj) => {
    if (!acc[obj.type]) {
      acc[obj.type] = [];
    }
    acc[obj.type].push(obj);
    return acc;
  }, {} as Record<ObjectionType, Objection[]>);

  const objectionTypes = Object.keys(groupedObjections) as ObjectionType[];

  return (
    <div className="space-y-6">
      {/* Summary */}
      <ObjectionsSummary objections={objections} />

      {/* No objections state */}
      {objections.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <ShieldAlert className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Objections Detected</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              No objections were identified in this call. This could mean the prospect was
              already well-qualified or the conversation focused on other areas.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Objections by type */}
      {objectionTypes.map((type) => {
        const typeObjs = groupedObjections[type];
        const config = objectionTypeConfig[type] || defaultTypeConfig;
        const IconComponent = config.icon;

        return (
          <div key={type} className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <IconComponent className={cn('h-5 w-5', config.color)} />
              {config.label} Objections ({typeObjs.length})
            </h3>
            <div className="grid gap-4">
              {typeObjs.map((objection) => (
                <ObjectionCard key={objection.id} objection={objection} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
