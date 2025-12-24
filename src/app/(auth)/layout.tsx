'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, BarChart3, MessageSquare, Users, Sparkles } from 'lucide-react';

const features = [
  {
    icon: BarChart3,
    title: 'AI-Powered Analytics',
    description: 'Get instant insights from every sales call',
  },
  {
    icon: MessageSquare,
    title: 'Smart Coaching',
    description: 'Personalized tips to improve performance',
  },
  {
    icon: Users,
    title: 'Team Performance',
    description: 'Track and compare rep metrics easily',
  },
];

const trustPoints = [
  'No credit card required',
  '14-day free trial',
  'Cancel anytime',
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname === '/login';

  return (
    <div className="min-h-screen flex">
      {/* Left side - Decorative panel (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2 animate-pulse-soft" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-1/2 translate-y-1/2 animate-pulse-soft animation-delay-2000" />
          <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl animate-float-slow" />
          <div className="absolute bottom-1/3 left-1/4 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl animate-float-slow animation-delay-2000" />
        </div>

        {/* Floating dots */}
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white/20 rounded-full animate-float"
            style={{
              top: `${15 + i * 15}%`,
              left: `${10 + i * 12}%`,
              animationDelay: `${i * 500}ms`,
            }}
          />
        ))}

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20 text-white">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 mb-12 group">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="text-white font-bold text-lg">SC</span>
            </div>
            <span className="font-bold text-2xl">
              SalesCoach <span className="text-blue-200">AI</span>
            </span>
          </Link>

          {/* Headline */}
          <h1 className="text-4xl xl:text-5xl font-bold mb-6 leading-tight">
            Transform Your Sales Team&apos;s{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-indigo-200">
              Performance
            </span>
          </h1>

          <p className="text-lg text-blue-100 mb-10 max-w-md">
            AI-powered conversation intelligence that turns every sales call into actionable coaching insights.
          </p>

          {/* Features */}
          <div className="space-y-6 mb-12">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="flex items-start gap-4 group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center group-hover:bg-white/20 group-hover:scale-110 transition-all">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">{feature.title}</h3>
                  <p className="text-sm text-blue-200">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Trust signals */}
          <div className="flex flex-wrap gap-4">
            {trustPoints.map((point, index) => (
              <span
                key={point}
                className="flex items-center text-sm text-blue-100"
              >
                <CheckCircle2 className="w-4 h-4 mr-2 text-green-400" />
                {point}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right side - Auth form */}
      <div className="flex-1 flex flex-col min-h-screen bg-gray-50">
        {/* Mobile logo header */}
        <div className="lg:hidden p-4 bg-white border-b">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">SC</span>
            </div>
            <span className="font-bold text-xl text-gray-900">
              SalesCoach <span className="text-blue-600">AI</span>
            </span>
          </Link>
        </div>

        {/* Form container */}
        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md">
            {/* Premium badge */}
            <div className="flex justify-center mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-full border border-blue-100">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">
                  {isLogin ? 'Welcome back' : 'Start your free trial'}
                </span>
              </div>
            </div>

            {/* Form content */}
            {children}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 text-center text-xs text-gray-500 border-t bg-white">
          <p>
            By continuing, you agree to our{' '}
            <Link href="/terms" className="text-blue-600 hover:underline">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="text-blue-600 hover:underline">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
