import React from 'react';
import type { PageBlock } from '@portfolio/types';
import { Button } from '../ui/Button';
import { ArrowRight } from 'lucide-react';

export const HeroBlock: React.FC<{ block: PageBlock }> = ({ block }) => {
  const content = block.content || {};
  const eyebrow = content.eyebrow || 'Software Developer & Solutions Architect';
  const title = content.title || 'Building dependable digital products and modern cloud solutions.';
  const description = content.description || '';
  const primaryLabel = content.primaryCtaLabel || 'View Projects';
  const primaryUrl = content.primaryCtaUrl || '#projects';
  const secondaryLabel = content.secondaryCtaLabel || 'Get in Touch';
  const secondaryUrl = content.secondaryCtaUrl || '#contact';

  return (
    <section className="relative overflow-hidden py-24 md:py-36 border-b border-border">
      {/* Background radial glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl">
          {eyebrow && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-pill bg-primary/10 border border-primary/20 text-primary text-caption font-semibold uppercase tracking-wider mb-6">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              {eyebrow}
            </div>
          )}

          <h1 className="text-display sm:text-[64px] font-display font-bold tracking-tight text-text-base leading-[1.08] mb-6">
            {title}
          </h1>

          {description && (
            <p className="text-body-lg text-text-muted leading-relaxed mb-8 max-w-2xl">
              {description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4">
            {primaryLabel && (
              <a href={primaryUrl}>
                <Button size="lg" className="group">
                  {primaryLabel}
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
              </a>
            )}

            {secondaryLabel && (
              <a href={secondaryUrl}>
                <Button variant="secondary" size="lg">
                  {secondaryLabel}
                </Button>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

