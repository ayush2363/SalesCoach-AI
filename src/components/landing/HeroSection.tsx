'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { cn } from '@/lib/utils';

export function HeroSection() {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold: 0.1 });

  return (
    <section
      id="hero"
      className="relative pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-indigo-50 -z-10" />

      {/* Animated background circles */}
      <div className="absolute top-20 right-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-float-slow" />
      <div className="absolute bottom-20 left-10 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-float-slow animation-delay-2000" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-soft" />

      <div className="container mx-auto px-4" ref={ref}>
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <div className="space-y-8">
            {/* Badge */}
            <div
              className={cn(
                'inline-flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium opacity-0',
                isVisible && 'animate-fade-down'
              )}
            >
              <span className="relative flex h-2 w-2 mr-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              AI-Powered Sales Coaching
            </div>

            {/* Headline */}
            <h1
              className={cn(
                'text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 opacity-0',
                isVisible && 'animate-fade-up'
              )}
              style={{ animationDelay: '100ms' }}
            >
              Stop listening to hours of calls.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 bg-[length:200%_auto] animate-gradient-shift">
                Start coaching in minutes.
              </span>
            </h1>

            {/* Subheadline */}
            <p
              className={cn(
                'text-lg md:text-xl text-gray-600 max-w-xl opacity-0',
                isVisible && 'animate-fade-up'
              )}
              style={{ animationDelay: '200ms' }}
            >
              AI-powered conversation intelligence that transforms every sales
              call into actionable coaching insights. Improve your team&apos;s
              performance without the endless hours of manual review.
            </p>

            {/* CTA Buttons */}
            <div
              className={cn(
                'flex flex-col sm:flex-row gap-4 opacity-0',
                isVisible && 'animate-fade-up'
              )}
              style={{ animationDelay: '300ms' }}
            >
              <Button size="xl" variant="gradient" asChild className="group shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-300">
                <Link href="/signup">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button size="xl" variant="outline" className="group hover:border-blue-300 transition-colors">
                <Play className="mr-2 h-5 w-5 text-blue-600 group-hover:scale-110 transition-transform" />
                Watch Demo
              </Button>
            </div>

            {/* Trust signals */}
            <div
              className={cn(
                'flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-600 opacity-0',
                isVisible && 'animate-fade-up'
              )}
              style={{ animationDelay: '400ms' }}
            >
              {[
                'No credit card required',
                '14-day free trial',
                'Cancel anytime',
              ].map((signal, index) => (
                <span key={index} className="flex items-center group">
                  <CheckCircle2 className="mr-2 h-4 w-4 text-green-500 group-hover:scale-110 transition-transform" />
                  {signal}
                </span>
              ))}
            </div>
          </div>

          {/* Right Column - Dashboard Preview */}
          <div
            className={cn(
              'relative lg:pl-8 opacity-0',
              isVisible && 'animate-fade-left'
            )}
            style={{ animationDelay: '300ms' }}
          >
            <div className="relative">
              {/* Main dashboard mockup */}
              <div className="bg-white rounded-2xl shadow-2xl border overflow-hidden hover:shadow-3xl transition-shadow duration-500">
                {/* Browser bar */}
                <div className="bg-gray-100 px-4 py-3 flex items-center space-x-2 border-b">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-400 hover:bg-red-500 transition-colors cursor-pointer" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400 hover:bg-yellow-500 transition-colors cursor-pointer" />
                    <div className="w-3 h-3 rounded-full bg-green-400 hover:bg-green-500 transition-colors cursor-pointer" />
                  </div>
                  <div className="flex-1 ml-4">
                    <div className="bg-white rounded px-3 py-1 text-xs text-gray-400 max-w-xs">
                      app.salescoach.ai/dashboard
                    </div>
                  </div>
                </div>

                {/* Dashboard content mockup */}
                <div className="p-6 space-y-4">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
                      <div className="h-3 w-24 bg-gray-100 rounded mt-2" />
                    </div>
                    <div className="flex space-x-2">
                      <div className="h-8 w-20 bg-blue-100 rounded hover:bg-blue-200 transition-colors cursor-pointer" />
                      <div className="h-8 w-8 bg-gray-100 rounded" />
                    </div>
                  </div>

                  {/* Metrics row */}
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: 'Avg Score', value: '82', color: 'bg-green-100 text-green-700' },
                      { label: 'Total Calls', value: '127', color: 'bg-blue-100 text-blue-700' },
                      { label: 'Talk Ratio', value: '48%', color: 'bg-yellow-100 text-yellow-700' },
                      { label: 'Coaching', value: '24', color: 'bg-purple-100 text-purple-700' },
                    ].map((metric, i) => (
                      <div
                        key={i}
                        className="bg-gray-50 rounded-lg p-3 hover:scale-105 transition-transform cursor-pointer"
                      >
                        <div className="text-xs text-gray-500">{metric.label}</div>
                        <div className={`text-lg font-bold mt-1 ${metric.color.split(' ')[1]}`}>
                          {metric.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Chart placeholder */}
                  <div className="bg-gray-50 rounded-lg p-4 h-32">
                    <div className="flex items-end justify-between h-full space-x-2">
                      {[40, 65, 55, 78, 62, 85, 72, 88, 75, 92].map((height, i) => (
                        <div
                          key={i}
                          className="flex-1 bg-gradient-to-t from-blue-500 to-blue-400 rounded-t hover:from-blue-600 hover:to-blue-500 transition-all cursor-pointer"
                          style={{
                            height: `${height}%`,
                            animationDelay: `${i * 100}ms`,
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Recent calls */}
                  <div className="space-y-2">
                    {[
                      { score: 85, color: 'bg-green-100 text-green-700' },
                      { score: 72, color: 'bg-yellow-100 text-yellow-700' },
                      { score: 91, color: 'bg-blue-100 text-blue-700' },
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-gray-200 group-hover:scale-110 transition-transform" />
                          <div>
                            <div className="h-3 w-28 bg-gray-200 rounded" />
                            <div className="h-2 w-20 bg-gray-100 rounded mt-1" />
                          </div>
                        </div>
                        <div className={`px-2 py-1 rounded text-xs font-medium ${item.color}`}>
                          {item.score}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Floating score card */}
              <div className="absolute -right-4 top-1/4 bg-white rounded-xl shadow-lg border p-4 w-40 animate-float">
                <div className="text-xs text-gray-500">Call Score</div>
                <div className="text-3xl font-bold text-green-600 mt-1">92</div>
                <div className="text-xs text-green-600 mt-1 flex items-center">
                  <ArrowRight className="w-3 h-3 mr-1 rotate-[-45deg]" />
                  +12% improvement
                </div>
              </div>

              {/* Floating coaching tip */}
              <div className="absolute -left-4 bottom-1/4 bg-white rounded-xl shadow-lg border p-4 w-48 animate-float animation-delay-2000">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center animate-pulse-soft">
                    <span className="text-white text-xs font-bold">AI</span>
                  </div>
                  <div className="text-xs font-medium">Coaching Tip</div>
                </div>
                <div className="text-xs text-gray-600 mt-2">
                  Try asking more discovery questions early in the call.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
