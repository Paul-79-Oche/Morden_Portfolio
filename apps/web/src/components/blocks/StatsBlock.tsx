import React from 'react';
import type { PageBlock } from '@portfolio/types';

interface StatItem {
  value: string;
  suffix?: string;
  label: string;
}

export const StatsBlock: React.FC<{ block: PageBlock }> = ({ block }) => {
  const content = block.content || {};
  const rawItems: StatItem[] = Array.isArray(content.items) ? content.items : [];
  // Filter out items without a value so we never display fake or empty stats
  const items = rawItems.filter((item) => item.value && item.value.trim() !== '');

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="py-12 md:py-16 bg-surface border-b border-border">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`grid grid-cols-2 md:grid-cols-${Math.min(items.length, 4)} gap-8 text-center`}>
          {items.map((item, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div className="text-h1 md:text-display font-display font-bold text-primary tracking-tight">
                {item.value}
                {item.suffix && <span className="text-accent">{item.suffix}</span>}
              </div>
              <div className="text-body-sm font-medium text-text-muted mt-2 uppercase tracking-wider">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

