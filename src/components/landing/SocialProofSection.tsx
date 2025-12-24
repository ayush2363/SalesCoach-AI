'use client';

import { Star, Quote } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { cn } from '@/lib/utils';

const testimonials = [
  {
    quote:
      "We've increased our team's win rate by 23% since using SalesCoach AI. The coaching suggestions are incredibly specific and actionable.",
    author: 'Sarah Chen',
    role: 'VP of Sales',
    company: 'TechCorp',
  },
  {
    quote:
      "Finally, I can coach my entire team effectively. The AI surfaces exactly what I need to focus on for each rep.",
    author: 'Michael Roberts',
    role: 'Sales Director',
    company: 'GrowthCo',
  },
];

const stats = [
  { value: 5000, suffix: '+', label: 'Calls analyzed' },
  { value: 35, suffix: '%', label: 'Avg improvement' },
  { value: 6, suffix: 'hrs', label: 'Saved per week' },
];

const companies = ['TechCorp', 'SalesForce', 'GrowthCo', 'StartupHQ', 'Enterprise'];

export function SocialProofSection() {
  const { ref: logosRef, isVisible: logosVisible } = useScrollAnimation<HTMLDivElement>();
  const { ref: testimonialsRef, isVisible: testimonialsVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.2 });
  const { ref: statsRef, isVisible: statsVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="testimonials" className="py-20 md:py-28 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Logo bar */}
        <div ref={logosRef} className="text-center mb-16">
          <p
            className={cn(
              'text-sm font-medium text-gray-500 mb-8 opacity-0',
              logosVisible && 'animate-fade-up'
            )}
          >
            Trusted by sales teams at
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
            {companies.map((company, i) => (
              <div
                key={i}
                className={cn(
                  'px-6 py-3 bg-gray-100 rounded-lg text-gray-400 font-semibold hover:bg-gray-200 hover:text-gray-600 transition-all cursor-default opacity-0',
                  logosVisible && 'animate-fade-up'
                )}
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {company}
              </div>
            ))}
          </div>
        </div>

        {/* Testimonials */}
        <div ref={testimonialsRef} className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-16">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className={cn(
                'group bg-white rounded-2xl p-8 shadow-sm border hover:shadow-xl hover:border-blue-200 transition-all duration-300 opacity-0',
                testimonialsVisible && 'animate-fade-up'
              )}
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className="w-5 h-5 fill-yellow-400 text-yellow-400 group-hover:scale-110 transition-transform"
                    style={{ transitionDelay: `${star * 50}ms` }}
                  />
                ))}
              </div>

              {/* Quote */}
              <div className="relative mb-6">
                <Quote className="absolute -top-2 -left-2 w-8 h-8 text-blue-100 group-hover:text-blue-200 transition-colors" />
                <p className="text-lg text-gray-700 relative z-10 pl-4 italic">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>
              </div>

              {/* Author */}
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-semibold group-hover:scale-110 transition-transform">
                  {testimonial.author
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">
                    {testimonial.author}
                  </div>
                  <div className="text-sm text-gray-500">
                    {testimonial.role} @ {testimonial.company}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div
          ref={statsRef}
          className={cn(
            'bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-8 md:p-12 max-w-4xl mx-auto opacity-0',
            statsVisible && 'animate-scale-in'
          )}
        >
          <div className="grid grid-cols-3 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-2 group-hover:scale-110 transition-transform inline-block">
                  <AnimatedCounter
                    end={stat.value}
                    duration={2000}
                    delay={index * 200}
                    suffix={stat.suffix}
                  />
                </div>
                <div className="text-sm md:text-base text-gray-600">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* MVP Note */}
        <p className="text-center text-xs text-gray-400 mt-8 animate-fade-in">
          * Example testimonials for demonstration purposes
        </p>
      </div>
    </section>
  );
}
