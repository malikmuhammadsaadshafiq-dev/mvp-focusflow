'use client';

import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'react';
import { cn } from '@/lib/utils';

interface SitePattern {
  domain: string;
  visits: number;
  riskLevel: 'low' | 'medium' | 'high';
}

interface PatternAnalyticsProps {
  patterns: SitePattern[];
}

export function PatternAnalytics({ patterns }: PatternAnalyticsProps) {
  const maxVisits = Math.max(...patterns.map((p) => p.visits));

  return (
    <div className="bg-bg-raised backdrop-blur-xl border border-border-default rounded-card p-5">
      <h3 className="font-medium text-text-primary text-sm mb-4">Browsing Patterns</h3>
      <div className="space-y-3">
        {patterns.map((pattern, index) => (
          <div key={pattern.domain} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-text-secondary truncate max-w-[200px]">{pattern.domain}</span>
              <span className="text-text-primary font-variant-numeric">{pattern.visits} visits</span>
            </div>
            <div className="h-2 bg-bg-base rounded-full overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-500',
                  pattern.riskLevel === 'high' && 'bg-error',
                  pattern.riskLevel === 'medium' && 'bg-warning',
                  pattern.riskLevel === 'low' && 'bg-success'
                )}
                style={{
                  width: `${(pattern.visits / maxVisits) * 100}%`,
                  transitionDelay: `${index * 50}ms`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4 mt-5 pt-4 border-t border-border-default">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-success" />
          <span className="text-text-tertiary text-xs">Focused</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-warning" />
          <span className="text-text-tertiary text-xs">Moderate</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-error" />
          <span className="text-text-tertiary text-xs">Doomscrolling</span>
        </div>
      </div>
    </div>
  );
}