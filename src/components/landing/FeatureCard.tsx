'use client';

import { type LucideIcon } from 'lucide-react';

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  highlight?: string;
}

export function FeatureCard({
  icon: Icon,
  title,
  description,
  highlight,
}: FeatureCardProps) {
  return (
    <div className="group bg-white rounded-2xl p-8 shadow-sm border hover:shadow-xl hover:border-blue-200 transition-all duration-300 hover:-translate-y-1">
      <div className="flex items-start gap-5">
        {/* Icon */}
        <div className="flex-shrink-0 relative">
          {/* Glow effect */}
          <div className="absolute inset-0 bg-blue-400 rounded-xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity duration-300" />

          <div className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
            <Icon className="w-7 h-7 text-white" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-xl font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
              {title}
            </h3>
            {highlight && (
              <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs font-medium group-hover:bg-green-200 transition-colors">
                {highlight}
              </span>
            )}
          </div>
          <p className="text-gray-600 leading-relaxed">{description}</p>
        </div>
      </div>
    </div>
  );
}
