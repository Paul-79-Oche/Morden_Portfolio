import React from 'react';
import type { PageBlock } from '@portfolio/types';
import { SectionHeader } from '../ui/SectionHeader';
import { ContactForm } from '../contact/ContactForm';
import { ContactInfoCard } from '../contact/ContactInfoCard';

export const ContactCTABlock: React.FC<{ block: PageBlock }> = ({ block }) => {
  const content = block.content || {};
  const headline = content.headline || 'Get in Touch';
  const description =
    content.description ||
    'Whether you have an upcoming project, engineering opportunity, or technical challenge to discuss, my inbox is open.';

  return (
    <section id="contact" className="py-20 md:py-32 bg-surface/50 border-b border-border relative overflow-hidden">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeader
          eyebrow="Initiate Contact"
          title={headline}
          description={description}
          align="center"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Info Card */}
          <div className="lg:col-span-5">
            <ContactInfoCard />
          </div>

          {/* Right Column: Interactive Form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
};
