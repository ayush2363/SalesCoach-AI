'use client';

import { useEffect, useState } from 'react';
import { useScrollAnimation } from './use-scroll-animation';

interface UseCounterAnimationOptions {
  end: number;
  duration?: number;
  delay?: number;
  startOnView?: boolean;
}

export function useCounterAnimation({
  end,
  duration = 2000,
  delay = 0,
  startOnView = true,
}: UseCounterAnimationOptions) {
  const [count, setCount] = useState(0);
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({
    threshold: 0.5,
    triggerOnce: true,
  });
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    if (startOnView && !isVisible) return;
    if (hasStarted) return;

    const timeout = setTimeout(() => {
      setHasStarted(true);
      const startTime = Date.now();
      const startValue = 0;

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function (ease-out-cubic)
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentValue = Math.floor(startValue + (end - startValue) * easeOut);

        setCount(currentValue);

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    }, delay);

    return () => clearTimeout(timeout);
  }, [end, duration, delay, startOnView, isVisible, hasStarted]);

  return { count, ref, isVisible };
}
