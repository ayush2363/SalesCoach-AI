'use client';

import { useCounterAnimation } from '@/hooks/use-counter-animation';
import { cn } from '@/lib/utils';

interface AnimatedCounterProps {
  end: number;
  duration?: number;
  delay?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function AnimatedCounter({
  end,
  duration = 2000,
  delay = 0,
  prefix = '',
  suffix = '',
  className,
}: AnimatedCounterProps) {
  const { count, ref } = useCounterAnimation({ end, duration, delay });

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}
