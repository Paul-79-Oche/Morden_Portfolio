import React from 'react';
import { PageLayout } from '../components/layout/PageLayout';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ContactForm } from '../components/contact/ContactForm';
import { ContactInfoCard } from '../components/contact/ContactInfoCard';

export const ContactPage: React.FC = () => {
  return (
    <PageLayout
      seoTitle="Contact"
      seoDescription="Get in touch with Paul Augustine Owoicho regarding engineering roles, systems architecture, or technical projects."
    >
      <div className="py-16 md:py-24 max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Direct Line"
          title="Contact & Collaboration"
          description="Have an inquiry, project scope, or opportunity to discuss? Send a direct message or connect through any of the channels below."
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
    </PageLayout>
  );
};

