'use client';

import Link from 'next/link';
import { Upload, Sparkles, TrendingUp, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { cn } from '@/lib/utils';

const steps = [
  {
    number: '01',
    icon: Upload,
    title: 'Upload',
    description: 'Upload call recordings or paste transcripts directly into the platform.',
    color: 'from-blue-500 to-blue-600',
    bgColor: 'bg-blue-50',
  },
  {
    number: '02',
    icon: Sparkles,
    title: 'AI Analyzes',
    description: 'Our AI analyzes talk ratio, objections, sentiment, discovery questions & more.',
    color: 'from-purple-500 to-purple-600',
    bgColor: 'bg-purple-50',
  },
  {
    number: '03',
    icon: TrendingUp,
    title: 'Coach & Improve',
    description: 'Get actionable coaching suggestions and track improvement over time.',
    color: 'from-green-500 to-green-600',
    bgColor: 'bg-green-50',
  },
];

export function HowItWorksSection() {
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation<HTMLDivElement>();
  const { ref: stepsRef, isVisible: stepsVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.2 });
  const { ref: ctaRef, isVisible: ctaVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="how-it-works" className="py-20 md:py-28 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div ref={headerRef} className="text-center mb-16">
          <span
            className={cn(
              'inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-4 opacity-0',
              headerVisible && 'animate-fade-down'
            )}
          >
            Simple Process
          </span>
          <h2
            className={cn(
              'text-3xl md:text-4xl font-bold text-gray-900 mb-4 opacity-0',
              headerVisible && 'animate-fade-up'
            )}
            style={{ animationDelay: '100ms' }}
          >
            How SalesCoach AI Works
          </h2>
          <p
            className={cn(
              'text-lg text-gray-600 max-w-2xl mx-auto opacity-0',
              headerVisible && 'animate-fade-up'
            )}
            style={{ animationDelay: '200ms' }}
          >
            Get started in minutes, not days. Our platform is designed to fit
            seamlessly into your existing workflow.
          </p>
        </div>

        {/* Steps */}
        <div ref={stepsRef} className="relative max-w-5xl mx-auto">
          {/* Connection line - desktop only */}
          <div
            className={cn(
              'hidden md:block absolute top-24 left-1/2 -translate-x-1/2 w-2/3 h-1 rounded-full overflow-hidden',
              stepsVisible ? 'opacity-100' : 'opacity-0'
            )}
            style={{ transition: 'opacity 0.5s ease-out 0.3s' }}
          >
            <div className="h-full bg-gradient-to-r from-blue-200 via-purple-200 to-green-200" />
            <div
              className={cn(
                'absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 origin-left',
                stepsVisible ? 'scale-x-100' : 'scale-x-0'
              )}
              style={{ transition: 'transform 1.5s ease-out 0.5s' }}
            />
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {steps.map((step, index) => (
              <div
                key={index}
                className={cn(
                  'relative text-center group opacity-0',
                  stepsVisible && 'animate-fade-up'
                )}
                style={{ animationDelay: `${index * 200}ms` }}
              >
                {/* Step number badge */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-3 py-1 rounded-full border shadow-sm text-sm font-medium text-gray-500 z-10">
                  Step {step.number}
                </div>

                {/* Icon container */}
                <div className="relative inline-flex mb-6 mt-4">
                  {/* Background glow */}
                  <div className={cn(
                    'absolute inset-0 rounded-2xl blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-500',
                    step.bgColor
                  )} />

                  <div
                    className={cn(
                      'relative w-20 h-20 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300',
                      step.color
                    )}
                  >
                    <step.icon className="w-10 h-10 text-white" />
                  </div>

                  {/* Arrow for desktop (except last) */}
                  {index < steps.length - 1 && (
                    <div className="hidden md:flex absolute -right-16 top-1/2 -translate-y-1/2 items-center">
                      <ArrowRight className="w-6 h-6 text-gray-300 group-hover:text-gray-400 group-hover:translate-x-1 transition-all" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                  {step.title}
                </h3>
                <p className="text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div
          ref={ctaRef}
          className={cn(
            'text-center mt-16 opacity-0',
            ctaVisible && 'animate-fade-up'
          )}
        >
          <Button size="lg" variant="gradient" asChild className="group shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transition-all">
            <Link href="/signup">
              See it in action
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
