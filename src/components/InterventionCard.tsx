'use client';

import { useState } from 'react';
import { Check, X, Clock, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Intervention {
  id: string;
  title: string;
  description: string;
  duration: number;
  type: 'breathing' | 'movement' | 'cognitive' | 'hydration';
  completed: boolean;
  createdAt: string;
}

interface InterventionCardProps {
  intervention: Intervention;
  onComplete: (id: string) => void;
  onDismiss: (id: string) => void;
  style?: React.CSSProperties;
}

const typeIcons = {
  breathing: Brain,
  movement: Brain,
  cognitive: Brain,
  hydration: Brain,
};

export function InterventionCard({ intervention, onComplete, onDismiss, style }: InterventionCardProps) {
  const [isExiting, setIsExiting] = useState(false);
  const Icon = typeIcons[intervention.type];

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => onDismiss(intervention.id), 200);
  };

  const handleComplete = () => {
    setIsExiting(true);
    setTimeout(() => onComplete(intervention.id), 200);
  };

  return (
    <div
      style={style}
      className={cn(
        'bg-bg-raised backdrop-blur-xl border border-border-default rounded-card p-4',
        'transition-all duration-200',
        'hover:border-border-strong hover:bg-bg-hover',
        isExiting && 'opacity-0 translate-x-4'
      )}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-button bg-accent/10 flex items-center justify-center flex-shrink-0">
          <Icon className="w-5 h-5 text-accent" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-text-primary text-sm leading-tight text-balance">
            {intervention.title}
          </h3>
          <p className="text-text-secondary text-sm mt-1 leading-relaxed">
            {intervention.description}
          </p>
          <div className="flex items-center gap-1 mt-3 text-text-tertiary text-xs">
            <Clock className="w-3 h-3" />
            <span>{intervention.duration} min</span>
          </div>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <button
          onClick={handleComplete}
          className="flex-1 h-9 px-3 rounded-button bg-accent hover:bg-accent-hover text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors shadow-lg shadow-accent/25"
        >
          <Check className="w-4 h-4" />
          Complete
        </button>
        <button
          onClick={handleDismiss}
          className="h-9 px-3 rounded-button border border-border-default hover:bg-bg-hover text-text-secondary hover:text-text-primary transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}