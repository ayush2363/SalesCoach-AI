'use client';

import { BarChart3, Target, Lightbulb, Users } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { cn } from '@/lib/utils';
import { FeatureCard } from './FeatureCard';

const features = [
  {
    icon: BarChart3,
    title: 'Call Scoring',
    description:
      'Automatic scoring based on proven criteria: talk ratio, discovery questions, objection handling, and more.',
    highlight: 'Consistent & objective',
  },
  {
    icon: Target,
    title: 'Objection Detection',
    description:
      'AI identifies objections in real-time and tags how they were handled - or missed entirely.',
    highlight: 'Never miss an objection',
  },
  {
    icon: Lightbulb,
    title: 'AI Coaching Tips',
    description:
      'Personalized coaching suggestions for each call and each rep, based on specific behaviors and patterns.',
    highlight: 'Actionable insights',
  },
  {
    icon: Users,
    title: 'Team Analytics',
    description:
      'Track performance trends across your entire team with visual dashboards and compare against benchmarks.',
    highlight: 'Data-driven coaching',
  },
];

const integrations = ['Zoom', 'Google Meet', 'Teams', 'Gong', 'Custom'];

export function FeaturesSection() {
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation<HTMLDivElement>();
  const { ref: gridRef, isVisible: gridVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.15 });
  const { ref: bannerRef, isVisible: bannerVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="features" className="py-20 md:py-28 bg-gray-50 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div ref={headerRef} className="text-center mb-16">
          <span
            className={cn(
              'inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-4 opacity-0',
              headerVisible && 'animate-fade-down'
            )}
          >
            Powerful Features
          </span>
          <h2
            className={cn(
              'text-3xl md:text-4xl font-bold text-gray-900 mb-4 opacity-0',
              headerVisible && 'animate-fade-up'
            )}
            style={{ animationDelay: '100ms' }}
          >
            Everything You Need to Coach Your Team
          </h2>
          <p
            className={cn(
              'text-lg text-gray-600 max-w-2xl mx-auto opacity-0',
              headerVisible && 'animate-fade-up'
            )}
            style={{ animationDelay: '200ms' }}
          >
            Purpose-built tools for sales managers who want to scale their
            coaching impact without sacrificing quality.
          </p>
        </div>

        {/* Features Grid */}
        <div ref={gridRef} className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
          {features.map((feature, index) => (
            <div
              key={index}
              className={cn('opacity-0', gridVisible && 'animate-fade-up')}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <FeatureCard
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                highlight={feature.highlight}
              />
            </div>
          ))}
        </div>

        {/* Additional feature highlight */}
        <div ref={bannerRef} className="mt-16 max-w-4xl mx-auto">
          <div
            className={cn(
              'relative bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 md:p-12 text-white overflow-hidden opacity-0',
              bannerVisible && 'animate-scale-in'
            )}
          >
            {/* Animated background pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 left-0 w-40 h-40 bg-white rounded-full -translate-x-1/2 -translate-y-1/2 animate-pulse-soft" />
              <div className="absolute bottom-0 right-0 w-60 h-60 bg-white rounded-full translate-x-1/3 translate-y-1/3 animate-pulse-soft animation-delay-2000" />
            </div>

            <div className="relative flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-4">
                  Works with Your Existing Tools
                </h3>
                <p className="text-blue-100 mb-6">
                  Upload recordings from any source - Zoom, Google Meet, phone
                  systems, or simply paste transcripts. SalesCoach AI works with
                  the tools you already use.
                </p>
                <div className="flex flex-wrap gap-3">
                  {integrations.map((tool, index) => (
                    <span
                      key={tool}
                      className={cn(
                        'px-4 py-2 bg-white/20 rounded-full text-sm font-medium hover:bg-white/30 transition-colors cursor-default opacity-0',
                        bannerVisible && 'animate-fade-up'
                      )}
                      style={{ animationDelay: `${300 + index * 100}ms` }}
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex-shrink-0">
                <div className="w-32 h-32 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm hover:scale-105 transition-transform">
                  <div className="grid grid-cols-2 gap-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="w-10 h-10 bg-white/20 rounded-lg hover:bg-white/30 transition-colors animate-pulse-soft"
                        style={{ animationDelay: `${i * 200}ms` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
