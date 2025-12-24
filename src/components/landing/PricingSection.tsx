'use client';

import Link from 'next/link';
import { Check, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { cn } from '@/lib/utils';

const plans = [
  {
    name: 'Starter',
    description: 'Perfect for small teams getting started',
    price: '$49',
    period: '/month',
    features: [
      'Up to 100 calls/month',
      'Basic AI analysis',
      'Call scoring',
      'Email support',
    ],
    cta: 'Start Free Trial',
    popular: false,
  },
  {
    name: 'Professional',
    description: 'For growing sales teams',
    price: '$149',
    period: '/month',
    features: [
      'Up to 500 calls/month',
      'Advanced AI analysis',
      'Objection detection',
      'Team analytics',
      'AI coaching tips',
      'Priority support',
    ],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    name: 'Enterprise',
    description: 'For large organizations',
    price: 'Custom',
    period: '',
    features: [
      'Unlimited calls',
      'Custom integrations',
      'Dedicated success manager',
      'SSO & advanced security',
      'Custom AI training',
      'SLA guarantee',
    ],
    cta: 'Contact Sales',
    popular: false,
  },
];

export function PricingSection() {
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation<HTMLDivElement>();
  const { ref: cardsRef, isVisible: cardsVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.15 });

  return (
    <section id="pricing" className="py-20 md:py-28 bg-gray-50 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div ref={headerRef} className="text-center mb-16">
          <span
            className={cn(
              'inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-4 opacity-0',
              headerVisible && 'animate-fade-down'
            )}
          >
            Simple Pricing
          </span>
          <h2
            className={cn(
              'text-3xl md:text-4xl font-bold text-gray-900 mb-4 opacity-0',
              headerVisible && 'animate-fade-up'
            )}
            style={{ animationDelay: '100ms' }}
          >
            Plans for Every Team Size
          </h2>
          <p
            className={cn(
              'text-lg text-gray-600 max-w-2xl mx-auto opacity-0',
              headerVisible && 'animate-fade-up'
            )}
            style={{ animationDelay: '200ms' }}
          >
            Start with a 14-day free trial. No credit card required.
          </p>
        </div>

        {/* Pricing Cards */}
        <div ref={cardsRef} className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={cn(
                'relative bg-white rounded-2xl p-8 shadow-sm border transition-all duration-500 group opacity-0',
                plan.popular
                  ? 'border-blue-500 shadow-xl md:scale-105 z-10 hover:shadow-2xl'
                  : 'hover:shadow-lg hover:border-gray-300 hover:-translate-y-1',
                cardsVisible && 'animate-fade-up'
              )}
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Popular badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium px-4 py-1.5 rounded-full shadow-lg">
                    <Sparkles className="w-4 h-4" />
                    Most Popular
                  </span>
                </div>
              )}

              {/* Plan header */}
              <div className="text-center mb-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                  {plan.name}
                </h3>
                <p className="text-gray-600 text-sm mb-4">{plan.description}</p>
                <div className="flex items-baseline justify-center">
                  <span className="text-4xl font-bold text-gray-900 group-hover:scale-110 transition-transform inline-block">
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-gray-500 ml-1">{plan.period}</span>
                  )}
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 group/item">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center group-hover/item:bg-green-200 group-hover/item:scale-110 transition-all">
                      <Check className="w-3 h-3 text-green-600" />
                    </div>
                    <span className="text-gray-600 group-hover/item:text-gray-900 transition-colors">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Button
                className={cn(
                  'w-full group/btn',
                  plan.popular
                    ? 'shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30'
                    : 'bg-gray-900 hover:bg-gray-800'
                )}
                variant={plan.popular ? 'gradient' : 'default'}
                asChild
              >
                <Link href="/signup">
                  {plan.cta}
                  <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>
          ))}
        </div>

        {/* Bottom note */}
        <p
          className={cn(
            'text-center text-sm text-gray-500 mt-12 opacity-0',
            cardsVisible && 'animate-fade-up'
          )}
          style={{ animationDelay: '500ms' }}
        >
          All plans include a 14-day free trial. Cancel anytime.
        </p>
      </div>
    </section>
  );
}
