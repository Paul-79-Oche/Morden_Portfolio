import React from 'react';
import type { ContentStatus } from '@portfolio/types';

interface StatusBadgeProps {
  status: ContentStatus | string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  switch (status) {
    case 'published':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>Published</span>
        </span>
      );
    case 'draft':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-highlight/10 px-2.5 py-0.5 text-[11px] font-semibold text-highlight">
          <span className="h-1.5 w-1.5 rounded-full bg-highlight" />
          <span>Draft</span>
        </span>
      );
    case 'archived':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-elevated border border-border px-2.5 py-0.5 text-[11px] font-medium text-text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-text-muted/60" />
          <span>Archived</span>
        </span>
      );
    case 'trashed':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-error/10 px-2.5 py-0.5 text-[11px] font-semibold text-error">
          <span className="h-1.5 w-1.5 rounded-full bg-error" />
          <span>Trashed</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center rounded-full bg-surface-elevated px-2 py-0.5 text-[11px] font-medium text-text-muted capitalize">
          {status}
        </span>
      );
  }
};

