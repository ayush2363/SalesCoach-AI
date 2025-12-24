import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ScoreBadgeProps {
  score: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ScoreBadge({
  score,
  showLabel = false,
  size = 'md',
  className,
}: ScoreBadgeProps) {
  const getColorClass = () => {
    if (score >= 80) return 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100';
    if (score >= 60) return 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100';
    if (score >= 40) return 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100';
    return 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100';
  };

  const getLabel = () => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Work';
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-0.5',
    lg: 'text-base px-3 py-1 font-semibold',
  };

  return (
    <Badge
      variant="outline"
      className={cn(
        getColorClass(),
        sizeClasses[size],
        'transition-colors',
        className
      )}
    >
      {score}
      {showLabel && <span className="ml-1">• {getLabel()}</span>}
    </Badge>
  );
}

// Export a function to get score color for use in other components
export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-yellow-600';
  if (score >= 40) return 'text-orange-600';
  return 'text-red-600';
}

export function getScoreBgColor(score: number): string {
  if (score >= 80) return 'bg-green-50';
  if (score >= 60) return 'bg-yellow-50';
  if (score >= 40) return 'bg-orange-50';
  return 'bg-red-50';
}
