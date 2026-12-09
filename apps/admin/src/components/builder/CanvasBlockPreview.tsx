import React from 'react';
import type { PageBlock } from '@portfolio/types';
import {
  Sparkles,
  BarChart3,
  User,
  Briefcase,
  Wrench,
  Layers,
  History,
  Quote,
  Mail,
  FileText,
  ExternalLink,
} from 'lucide-react';

interface CanvasBlockPreviewProps {
  block: PageBlock;
}

export const CanvasBlockPreview: React.FC<CanvasBlockPreviewProps> = ({ block }) => {
  const { blockType, content = {} } = block;

  switch (blockType) {
    case 'hero':
      return (
        <div className="space-y-3 p-6 text-center">
          {content.eyebrow && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{content.eyebrow}</span>
            </div>
          )}
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-text-base max-w-xl mx-auto">
            {content.title || 'Hero Headline'}
          </h2>
          <p className="text-xs text-text-muted max-w-md mx-auto leading-relaxed">
            {content.description || 'Hero description and positioning statement.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            {content.primaryCtaLabel && (
              <span className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs">
                {content.primaryCtaLabel}
              </span>
            )}
            {content.secondaryCtaLabel && (
              <span className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-text-base">
                {content.secondaryCtaLabel}
              </span>
            )}
          </div>
        </div>
      );

    case 'stats':
      const items = content.items || [];
      return (
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {items.map((stat: any, idx: number) => (
              <div key={idx} className="rounded-xl border border-border/80 bg-surface-elevated p-4 text-center">
                <div className="text-2xl font-bold text-text-base tracking-tight">
                  {stat.value}
                  <span className="text-primary">{stat.suffix || ''}</span>
                </div>
                <div className="text-[11px] font-medium text-text-muted mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'about':
      return (
        <div className="p-6 space-y-2">
          <h3 className="text-base font-bold text-text-base">{content.headline || 'About Me'}</h3>
          <p className="text-xs text-text-muted leading-relaxed line-clamp-3">
            {content.bio || 'Developer background and summary.'}
          </p>
          <div className="flex items-center gap-4 text-[11px] text-text-muted pt-2 font-medium">
            {content.location && <span>📍 {content.location}</span>}
            {content.experienceYears && <span>⏱️ {content.experienceYears} Years Experience</span>}
          </div>
        </div>
      );

    case 'projects':
      return (
        <div className="p-6 space-y-3">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <div>
              <h3 className="text-base font-bold text-text-base">{content.headline || 'Featured Projects'}</h3>
              <p className="text-xs text-text-muted">{content.subheadline || 'Live portfolio applications'}</p>
            </div>
            <span className="text-[11px] font-mono text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
              Live Query (Limit: {content.limit || 6})
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl border border-border/60 bg-surface-elevated p-3">
              <div className="h-20 rounded-lg bg-surface flex items-center justify-center text-text-muted text-xs">
                Project Card Preview
              </div>
            </div>
            <div className="rounded-xl border border-border/60 bg-surface-elevated p-3">
              <div className="h-20 rounded-lg bg-surface flex items-center justify-center text-text-muted text-xs">
                Project Card Preview
              </div>
            </div>
          </div>
        </div>
      );

    case 'skills':
      return (
        <div className="p-6 space-y-2">
          <h3 className="text-base font-bold text-text-base">{content.headline || 'Skills & Tech Stack'}</h3>
          <p className="text-xs text-text-muted">{content.subheadline || 'Categorized competencies'}</p>
          <div className="flex flex-wrap gap-2 pt-2">
            {['TypeScript', 'React.js', 'PostgreSQL', 'Fastify', 'Tailwind CSS', 'Docker'].map((s) => (
              <span key={s} className="rounded-lg bg-surface-elevated px-2.5 py-1 text-[11px] font-medium text-text-muted border border-border/60">
                {s}
              </span>
            ))}
          </div>
        </div>
      );

    case 'services':
      return (
        <div className="p-6 space-y-2">
          <h3 className="text-base font-bold text-text-base">{content.headline || 'Services Offered'}</h3>
          <p className="text-xs text-text-muted">{content.subheadline || 'Technical consulting & architecture'}</p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-xl border border-border/60 bg-surface-elevated p-3 text-xs">
              <span className="font-semibold text-text-base">Full-Stack Development</span>
            </div>
            <div className="rounded-xl border border-border/60 bg-surface-elevated p-3 text-xs">
              <span className="font-semibold text-text-base">System Architecture</span>
            </div>
          </div>
        </div>
      );

    case 'experience':
      return (
        <div className="p-6 space-y-2">
          <h3 className="text-base font-bold text-text-base">{content.headline || 'Experience'}</h3>
          <p className="text-xs text-text-muted">{content.subheadline || 'Career history timeline'}</p>
          <div className="rounded-xl border border-border/60 bg-surface-elevated p-3 text-xs flex items-center justify-between">
            <span className="font-semibold text-text-base">Senior Software Engineer &middot; Acme Corp</span>
            <span className="text-[11px] text-text-muted font-mono">2022 &rarr; Present</span>
          </div>
        </div>
      );

    case 'testimonials':
      return (
        <div className="p-6 space-y-2">
          <h3 className="text-base font-bold text-text-base">{content.headline || 'Testimonials'}</h3>
          <div className="rounded-xl border border-border/60 bg-surface-elevated p-4 text-xs italic text-text-muted">
            &ldquo;Exceptional engineering leadership and high quality delivery...&rdquo;
          </div>
        </div>
      );

    case 'contact_cta':
      return (
        <div className="p-6 text-center space-y-2 bg-primary/5 rounded-xl border border-primary/20">
          <h3 className="text-base font-bold text-text-base">{content.headline || 'Ready to start a project?'}</h3>
          <p className="text-xs text-text-muted max-w-sm mx-auto">{content.description || 'Get in touch today.'}</p>
          <div className="pt-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs">
              <span>{content.buttonLabel || 'Contact Me'}</span>
              <ExternalLink className="h-3 w-3" />
            </span>
          </div>
        </div>
      );

    case 'rich_text':
      return (
        <div className="p-6 space-y-2">
          {content.headline && <h3 className="text-base font-bold text-text-base">{content.headline}</h3>}
          <div className="text-xs text-text-muted leading-relaxed whitespace-pre-wrap">
            {content.body || 'Custom text content...'}
          </div>
        </div>
      );

    default:
      return (
        <div className="p-6 text-center text-xs text-text-muted">
          Unknown block type: <code className="font-mono">{blockType}</code>
        </div>
      );
  }
};

