import React from 'react';
import { useLocation } from 'react-router-dom';
import { Layers, Sparkles } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  description: string;
  phase: string;
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({ title, description, phase }) => {
  const location = useLocation();

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary mb-2">
            <Sparkles className="h-3 w-3" />
            <span>{phase}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text-base">{title}</h1>
          <p className="mt-1 text-sm text-text-muted">{description}</p>
        </div>
      </div>

      {/* Empty / Foundation State Card */}
      <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/50 p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-elevated text-primary shadow-xs">
          <Layers className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-base font-bold text-text-base">{title} Module Scaffolded</h2>
        <p className="mt-1.5 max-w-md text-xs text-text-muted">
          The administrative navigation and routing for <code className="font-mono text-primary">{location.pathname}</code> are verified. Full content schemas and editors will be connected in subsequent prompts.
        </p>
      </div>
    </div>
  );
};

