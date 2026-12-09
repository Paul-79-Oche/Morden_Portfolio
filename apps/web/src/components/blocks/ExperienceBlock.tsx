import React from 'react';
import { useQuery } from '@tanstack/react-query';
import type { PageBlock } from '@portfolio/types';
import { fetchResume } from '../../lib/api';
import { SectionHeader } from '../ui/SectionHeader';
import { Badge } from '../ui/Badge';
import { Calendar, MapPin } from 'lucide-react';

export const ExperienceBlock: React.FC<{ block: PageBlock }> = ({ block }) => {
  const content = block.content || {};
  const headline = content.headline || 'Work Experience';
  const subheadline = content.subheadline || 'Professional engineering journey and career milestones.';

  const { data: resume, isLoading } = useQuery({
    queryKey: ['resume'],
    queryFn: () => fetchResume(),
  });

  const experiences = resume?.experience || [];

  return (
    <section id="experience" className="py-20 md:py-32 border-b border-border bg-background">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Career Timeline"
          title={headline}
          description={subheadline}
          align="center"
        />

        {isLoading ? (
          <div className="text-center py-12 text-text-muted">Loading experience history...</div>
        ) : experiences.length === 0 ? (
          <div className="text-center py-12 text-text-muted">
            No work experience records published yet.
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-8 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-border">
            {experiences.map((exp) => (
              <div key={exp.id} className="relative pl-10">
                {/* Timeline node */}
                <div className="absolute left-2 top-1.5 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-primary border-4 border-background" />

                <div className="bg-surface border border-border rounded-lg p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <h3 className="text-h4 font-display font-semibold text-text-base">
                      {exp.position}
                    </h3>
                    <div className="flex items-center gap-1.5 text-caption text-text-muted font-medium">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {exp.startDate} – {exp.currentPosition ? 'Present' : exp.endDate || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-body-sm text-text-muted mb-4">
                    <span className="font-medium text-primary">{exp.company}</span>
                    {exp.location && (
                      <span className="flex items-center gap-1 text-caption">
                        <MapPin className="w-3 h-3" />
                        {exp.location}
                      </span>
                    )}
                    {exp.currentPosition && <Badge variant="accent">Current Role</Badge>}
                  </div>

                  {exp.description && (
                    <p className="text-body-sm text-text-muted mb-4 leading-relaxed whitespace-pre-line">
                      {exp.description}
                    </p>
                  )}

                  {exp.achievements && exp.achievements.length > 0 && (
                    <ul className="list-disc list-inside space-y-1 text-body-sm text-text-muted mb-4">
                      {exp.achievements.map((ach, idx) => (
                        <li key={idx}>{ach}</li>
                      ))}
                    </ul>
                  )}

                  {exp.technologies && exp.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-3 border-t border-border">
                      {exp.technologies.map((tech, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-mono px-2 py-0.5 rounded bg-background border border-border text-text-muted"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
