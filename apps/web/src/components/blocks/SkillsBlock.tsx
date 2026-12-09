import React from 'react';
import { useQuery } from '@tanstack/react-query';
import type { PageBlock, Skill } from '@portfolio/types';
import { fetchResume } from '../../lib/api';
import { SectionHeader } from '../ui/SectionHeader';
import { Card } from '../ui/Card';

export const SkillsBlock: React.FC<{ block: PageBlock }> = ({ block }) => {
  const content = block.content || {};
  const headline = content.headline || 'Skills & Technical Stack';
  const subheadline = content.subheadline || 'A comprehensive toolkit built through hands-on development and architecture.';

  const { data: resume, isLoading } = useQuery({
    queryKey: ['resume'],
    queryFn: () => fetchResume(),
  });

  const skills: Skill[] = resume?.skills || [];

  // Group skills by category if category is present, otherwise group as "General"
  const groupedSkills = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    const categoryName = skill.category?.name || 'Core Technologies';
    if (!acc[categoryName]) {
      acc[categoryName] = [];
    }
    acc[categoryName].push(skill);
    return acc;
  }, {});

  const categoryNames = Object.keys(groupedSkills);

  return (
    <section id="skills" className="py-20 md:py-32 border-b border-border bg-surface">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Expertise"
          title={headline}
          description={subheadline}
          align="center"
        />

        {isLoading ? (
          <div className="text-center py-12 text-text-muted">Loading technical stack...</div>
        ) : skills.length === 0 ? (
          <div className="text-center py-12 text-text-muted">
            No technical skills published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categoryNames.map((category) => (
              <Card key={category} className="flex flex-col">
                <h3 className="text-h4 font-display font-semibold text-text-base mb-4 pb-2 border-b border-border">
                  {category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {groupedSkills[category].map((skill) => (
                    <span
                      key={skill.id}
                      className="inline-flex items-center px-3 py-1.5 rounded-md bg-background border border-border text-body-sm text-text-base font-medium transition-colors hover:border-primary/50"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

