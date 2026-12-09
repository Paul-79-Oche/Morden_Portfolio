import React from 'react';
import type { BlockType } from '@portfolio/types';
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
  Plus,
} from 'lucide-react';

interface BlockDefinition {
  type: BlockType;
  title: string;
  description: string;
  icon: React.ElementType;
}

export const AVAILABLE_BLOCKS: BlockDefinition[] = [
  {
    type: 'hero',
    title: 'Hero Section',
    description: 'Impactful developer positioning, headline, bio, and call-to-actions.',
    icon: Sparkles,
  },
  {
    type: 'stats',
    title: 'Stats & Metrics',
    description: 'Display key career numbers (years experience, projects, clients).',
    icon: BarChart3,
  },
  {
    type: 'about',
    title: 'About Bio',
    description: 'Detailed developer background, philosophy, and CV download.',
    icon: User,
  },
  {
    type: 'projects',
    title: 'Projects Showcase',
    description: 'Dynamic grid or carousel pulling live portfolio projects.',
    icon: Briefcase,
  },
  {
    type: 'skills',
    title: 'Skills & Stack',
    description: 'Interactive categorized tech stack and proficiency meters.',
    icon: Wrench,
  },
  {
    type: 'services',
    title: 'Services Grid',
    description: 'Technical consulting and specialized capabilities offered.',
    icon: Layers,
  },
  {
    type: 'experience',
    title: 'Career Timeline',
    description: 'Chronological roles, company references, and achievements.',
    icon: History,
  },
  {
    type: 'testimonials',
    title: 'Testimonials Slider',
    description: 'Client reviews, peer feedback, and authentic recommendations.',
    icon: Quote,
  },
  {
    type: 'contact_cta',
    title: 'Contact CTA',
    description: 'Direct inquiry prompt, email contact, and conversation starter.',
    icon: Mail,
  },
  {
    type: 'rich_text',
    title: 'Custom Content',
    description: 'Freeform rich text, headings, and markdown-compatible blocks.',
    icon: FileText,
  },
];

interface BlockPaletteProps {
  onAddBlock: (type: BlockType) => void;
}

export const BlockPalette: React.FC<BlockPaletteProps> = ({ onAddBlock }) => {
  return (
    <div className="flex h-full flex-col overflow-y-auto border-r border-border bg-surface p-4 text-xs">
      <div className="mb-4">
        <h3 className="font-bold uppercase tracking-wider text-text-muted text-[11px]">
          Content Blocks
        </h3>
        <p className="text-[11px] text-text-muted mt-0.5">Click any block to add it to the canvas</p>
      </div>

      <div className="space-y-2">
        {AVAILABLE_BLOCKS.map((block) => {
          const Icon = block.icon;
          return (
            <button
              key={block.type}
              type="button"
              onClick={() => onAddBlock(block.type)}
              className="group flex w-full items-start gap-3 rounded-xl border border-border/80 bg-surface-elevated p-3 text-left hover:border-primary/50 hover:bg-surface transition-all shadow-xs cursor-pointer"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface text-text-muted group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-text-base truncate group-hover:text-primary transition-colors">
                    {block.title}
                  </span>
                  <Plus className="h-3.5 w-3.5 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-[11px] text-text-muted leading-tight mt-0.5 line-clamp-2">
                  {block.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

