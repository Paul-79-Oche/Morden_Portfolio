import React from 'react';
import type { PageBlock } from '@portfolio/types';
import { SectionHeader } from '../ui/SectionHeader';

export const RichTextBlock: React.FC<{ block: PageBlock }> = ({ block }) => {
  const content = block.content || {};
  const headline = content.headline || '';
  const body = content.body || '';

  return (
    <section className="py-16 md:py-24 border-b border-border bg-background">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          {headline && (
            <SectionHeader
              title={headline}
              align="left"
              className="mb-8"
            />
          )}

          {body && (
            <div className="prose prose-slate dark:prose-invert max-w-none text-body text-text-muted leading-relaxed whitespace-pre-line">
              {body}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

