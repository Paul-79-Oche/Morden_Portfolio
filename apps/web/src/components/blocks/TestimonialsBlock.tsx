import React from 'react';
import { useQuery } from '@tanstack/react-query';
import type { PageBlock } from '@portfolio/types';
import { fetchTestimonials } from '../../lib/api';
import { SectionHeader } from '../ui/SectionHeader';
import { Card } from '../ui/Card';
import { Quote } from 'lucide-react';

export const TestimonialsBlock: React.FC<{ block: PageBlock }> = ({ block }) => {
  const content = block.content || {};
  const headline = content.headline || 'Endorsements & Testimonials';
  const subheadline = content.subheadline || 'Feedback and recommendations from colleagues and leadership.';

  const { data: testimonials = [], isLoading } = useQuery({
    queryKey: ['testimonials'],
    queryFn: () => fetchTestimonials(),
  });

  if (!isLoading && testimonials.length === 0) {
    return null; // Don't show empty block if there are no real testimonials
  }

  return (
    <section id="testimonials" className="py-20 md:py-32 border-b border-border bg-surface">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Social Proof"
          title={headline}
          description={subheadline}
          align="center"
        />

        {isLoading ? (
          <div className="text-center py-12 text-text-muted">Loading testimonials...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((item) => (
              <Card key={item.id} className="flex flex-col justify-between bg-background">
                <div>
                  <Quote className="w-8 h-8 text-primary/30 mb-4" />
                  <p className="text-body-sm text-text-base italic leading-relaxed mb-6">
                    "{item.testimonial}"
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-border">
                  {item.photo ? (
                    <img
                      src={item.photo}
                      alt={item.personName}
                      className="w-10 h-10 rounded-full object-cover border border-border"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-caption">
                      {item.personName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h4 className="text-body-sm font-semibold text-text-base">
                      {item.personName}
                    </h4>
                    <p className="text-caption text-text-muted">
                      {item.position} {item.company ? `at ${item.company}` : ''}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

