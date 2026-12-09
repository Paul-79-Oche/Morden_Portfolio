import React from 'react';
import type { PageBlock } from '@portfolio/types';
import { SectionHeader } from '../ui/SectionHeader';
import { MapPin, Briefcase } from 'lucide-react';

export const AboutBlock: React.FC<{ block: PageBlock }> = ({ block }) => {
  const content = block.content || {};
  const headline = content.headline || 'About Me';
  const bio = content.bio || '';
  const location = content.location || '';
  const experienceYears = content.experienceYears || '';

  return (
    <section id="about" className="py-20 md:py-32 border-b border-border bg-background">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <SectionHeader
            eyebrow="Introduction"
            title={headline}
            align="left"
            className="mb-8"
          />

          {bio && (
            <div className="text-body-lg text-text-muted leading-relaxed space-y-4 mb-8 whitespace-pre-line">
              {bio}
            </div>
          )}

          <div className="flex flex-wrap gap-6 pt-4 border-t border-border">
            {location && (
              <div className="flex items-center gap-2 text-body-sm text-text-muted">
                <MapPin className="w-4 h-4 text-primary" />
                <span>{location}</span>
              </div>
            )}
            {experienceYears && (
              <div className="flex items-center gap-2 text-body-sm text-text-muted">
                <Briefcase className="w-4 h-4 text-primary" />
                <span>{experienceYears} Years Professional Experience</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

