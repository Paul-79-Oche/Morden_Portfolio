import React from 'react';
import type { PageBlock } from '@portfolio/types';
import { HeroBlock } from './HeroBlock';
import { StatsBlock } from './StatsBlock';
import { AboutBlock } from './AboutBlock';
import { ProjectsBlock } from './ProjectsBlock';
import { ServicesBlock } from './ServicesBlock';
import { SkillsBlock } from './SkillsBlock';
import { ExperienceBlock } from './ExperienceBlock';
import { TestimonialsBlock } from './TestimonialsBlock';
import { ContactCTABlock } from './ContactCTABlock';
import { RichTextBlock } from './RichTextBlock';

const BLOCK_REGISTRY: Record<string, React.FC<{ block: PageBlock }>> = {
  hero: HeroBlock,
  stats: StatsBlock,
  about: AboutBlock,
  projects: ProjectsBlock,
  services: ServicesBlock,
  skills: SkillsBlock,
  experience: ExperienceBlock,
  testimonials: TestimonialsBlock,
  contact_cta: ContactCTABlock,
  rich_text: RichTextBlock,
};

export interface BlockRendererProps {
  blocks?: PageBlock[];
}

export const BlockRenderer: React.FC<BlockRendererProps> = ({ blocks = [] }) => {
  // Filter visible and sort by orderIndex ascending
  const visibleBlocks = blocks
    .filter((b) => b.isVisible !== false)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  if (visibleBlocks.length === 0) {
    return null;
  }

  return (
    <div>
      {visibleBlocks.map((block) => {
        const Component = BLOCK_REGISTRY[block.blockType];
        if (!Component) {
          // Unknown block types are safely skipped
          return null;
        }
        return <Component key={block.id} block={block} />;
      })}
    </div>
  );
};

