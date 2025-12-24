'use client';

import { Phone, Target, BarChart, Clock } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { cn } from '@/lib/utils';

const painPoints = [
  {
    icon: Phone,
    quote: "I can only review 10% of my team's calls",
    description:
      'Manual call reviews are time-consuming, and most coaching opportunities slip through the cracks.',
  },
  {
    icon: Target,
    quote: "I don't know what my top reps do differently",
    description:
      'Without systematic analysis, the secrets of your best performers stay hidden.',
  },
  {
    icon: BarChart,
    quote: "I have no way to prove coaching is working",
    description:
      'Tracking improvement over time is nearly impossible without the right data.',
  },
];

export function ProblemSection() {
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation<HTMLDivElement>();
  const { ref: cardsRef, isVisible: cardsVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.2 });
  const { ref: statsRef, isVisible: statsVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="problem" className="py-20 md:py-28 bg-gray-50 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div ref={headerRef} className="text-center mb-16">
          <h2
            className={cn(
              'text-3xl md:text-4xl font-bold text-gray-900 mb-4 opacity-0',
              headerVisible && 'animate-fade-up'
            )}
          >
            Sound Familiar?
          </h2>
          <p
            className={cn(
              'text-lg text-gray-600 max-w-2xl mx-auto opacity-0',
              headerVisible && 'animate-fade-up'
            )}
            style={{ animationDelay: '100ms' }}
          >
            Sales managers face these challenges every day. You&apos;re not
            alone.
          </p>
        </div>

        {/* Pain Point Cards */}
        <div ref={cardsRef} className="grid md:grid-cols-3 gap-8 mb-16">
          {painPoints.map((point, index) => (
            <div
              key={index}
              className={cn(
                'bg-white rounded-2xl p-8 shadow-sm border hover:shadow-lg hover:border-red-200 transition-all duration-300 group opacity-0',
                cardsVisible && 'animate-fade-up'
              )}
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Icon */}
              <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-red-200 transition-all duration-300">
                <point.icon className="w-6 h-6 text-red-600" />
              </div>

              {/* Quote */}
              <div className="relative mb-4">
                <span className="text-5xl text-gray-200 font-serif absolute -top-4 -left-2 group-hover:text-red-100 transition-colors">
                  &ldquo;
                </span>
                <p className="text-xl font-semibold text-gray-900 relative z-10 pl-4">
                  {point.quote}
                </p>
              </div>

              {/* Description */}
              <p className="text-gray-600">{point.description}</p>
            </div>
          ))}
        </div>

        {/* Statistics */}
        <div
          ref={statsRef}
          className={cn(
            'bg-white rounded-2xl p-8 md:p-12 shadow-sm border max-w-4xl mx-auto hover:shadow-lg transition-shadow duration-300 opacity-0',
            statsVisible && 'animate-scale-in'
          )}
        >
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16">
            <div className="flex items-center gap-4 group">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <div className="text-4xl font-bold text-gray-900">6+</div>
                <div className="text-gray-600">hours per week</div>
              </div>
            </div>

            <div className="hidden md:block w-px h-16 bg-gray-200" />

            <div className="text-center md:text-left">
              <p className="text-lg text-gray-700">
                Sales managers spend <span className="font-semibold">6+ hours per week</span> on
                call reviews, yet miss{' '}
                <span className="font-semibold text-red-600 relative">
                  90% of coaching opportunities
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-red-600 scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                </span>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
