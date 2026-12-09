import React from 'react';
import { useQuery } from '@tanstack/react-query';
import type { PageBlock } from '@portfolio/types';
import { fetchServices } from '../../lib/api';
import { SectionHeader } from '../ui/SectionHeader';
import { Card } from '../ui/Card';
import { Code, Server, Cpu, Database, Cloud, Layers } from 'lucide-react';

export const ServicesBlock: React.FC<{ block: PageBlock }> = ({ block }) => {
  const content = block.content || {};
  const headline = content.headline || 'Specialized Services';
  const subheadline = content.subheadline || 'High-impact technical capabilities across frontend, backend, and infrastructure.';

  const { data: services = [], isLoading } = useQuery({
    queryKey: ['services'],
    queryFn: () => fetchServices(),
  });

  const getServiceIcon = (index: number) => {
    const icons = [Code, Server, Database, Cloud, Cpu, Layers];
    const Icon = icons[index % icons.length];
    return <Icon className="w-6 h-6 text-primary" />;
  };

  return (
    <section id="services" className="py-20 md:py-32 border-b border-border bg-background">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Capabilities"
          title={headline}
          description={subheadline}
          align="center"
        />

        {isLoading ? (
          <div className="text-center py-12 text-text-muted">Loading services...</div>
        ) : services.length === 0 ? (
          <div className="text-center py-12 text-text-muted">
            No services listed yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Card key={service.id} hover className="flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mb-6">
                    {getServiceIcon(index)}
                  </div>
                  <h3 className="text-h4 font-display font-semibold text-text-base mb-3">
                    {service.title}
                  </h3>
                  <p className="text-body-sm text-text-muted leading-relaxed">
                    {service.description}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

