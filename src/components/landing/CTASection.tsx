'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { cn } from '@/lib/utils';

const trustSignals = [
  'No credit card required',
  '14-day free trial',
  'Cancel anytime',
];

export function CTASection() {
  const { ref, isVisible } = useScrollAnimation<HTMLElement>({ threshold: 0.3 });

  return (
    <section ref={ref} id="cta" className="py-20 md:py-28 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800" />

      {/* Animated decorative elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2 animate-pulse-soft" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-1/2 translate-y-1/2 animate-pulse-soft animation-delay-2000" />
      <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl animate-float-slow" />
      <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl animate-float-slow animation-delay-2000" />

      {/* Particle-like dots */}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-white/20 rounded-full animate-float"
          style={{
            top: `${20 + i * 15}%`,
            left: `${10 + i * 15}%`,
            animationDelay: `${i * 500}ms`,
          }}
        />
      ))}

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          {/* Headline */}
          <h2
            className={cn(
              'text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 opacity-0',
              isVisible && 'animate-fade-up'
            )}
          >
            Ready to Transform Your Sales Coaching?
          </h2>

          {/* Subheadline */}
          <p
            className={cn(
              'text-xl text-blue-100 mb-10 opacity-0',
              isVisible && 'animate-fade-up'
            )}
            style={{ animationDelay: '100ms' }}
          >
            Start analyzing your calls in under 5 minutes. See exactly where
            your team can improve and coach them to success.
          </p>

          {/* CTA Button */}
          <div
            className={cn(
              'mb-10 opacity-0',
              isVisible && 'animate-scale-in'
            )}
            style={{ animationDelay: '200ms' }}
          >
            <Button
              size="xl"
              className="bg-white text-blue-600 hover:bg-gray-100 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 group"
              asChild
            >
              <Link href="/signup">
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>

          {/* Trust signals */}
          <div
            className={cn(
              'flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-blue-100 opacity-0',
              isVisible && 'animate-fade-up'
            )}
            style={{ animationDelay: '300ms' }}
          >
            {trustSignals.map((signal, index) => (
              <span key={index} className="flex items-center text-sm group">
                <CheckCircle2 className="mr-2 h-4 w-4 text-green-400 group-hover:scale-110 transition-transform" />
                {signal}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
