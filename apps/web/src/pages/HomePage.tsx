import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { fetchPage } from '../lib/api';
import { PageLayout } from '../components/layout/PageLayout';
import { BlockRenderer } from '../components/blocks/BlockRenderer';
import type { PageBlock } from '@portfolio/types';

export const HomePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const previewToken = searchParams.get('previewToken') || undefined;

  const { data: page } = useQuery({
    queryKey: ['page', 'home', previewToken],
    queryFn: () => fetchPage('home', previewToken),
    retry: false,
  });

  const hasBlocks = page && page.blocks && page.blocks.length > 0;

  // Fallback blocks if no CMS page or blocks have been configured yet
  const defaultBlocks: PageBlock[] = [
    {
      id: 'default-hero',
      pageId: 'home',
      blockType: 'hero',
      orderIndex: 0,
      isVisible: true,
      settings: {},
      content: {
        eyebrow: 'Software Engineer & Solutions Architect',
        title: 'Building scalable systems, robust APIs, and modern digital experiences.',
        description:
          'Engineering modern web applications with a focus on architecture, performance, and clean design patterns.',
        primaryCtaLabel: 'Explore Projects',
        primaryCtaUrl: '#projects',
        secondaryCtaLabel: 'Get In Touch',
        secondaryCtaUrl: '#contact',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'default-projects',
      pageId: 'home',
      blockType: 'projects',
      orderIndex: 1,
      isVisible: true,
      settings: {},
      content: {
        headline: 'Featured Work',
        subheadline: 'A showcase of deployed applications and architectures.',
        limit: 6,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'default-services',
      pageId: 'home',
      blockType: 'services',
      orderIndex: 2,
      isVisible: true,
      settings: {},
      content: {
        headline: 'Technical Services',
        subheadline: 'End-to-end development, architecture advisory, and systems engineering.',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'default-skills',
      pageId: 'home',
      blockType: 'skills',
      orderIndex: 3,
      isVisible: true,
      settings: {},
      content: {
        headline: 'Technical Stack',
        subheadline: 'Core competencies across languages, frameworks, and cloud infrastructure.',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'default-experience',
      pageId: 'home',
      blockType: 'experience',
      orderIndex: 4,
      isVisible: true,
      settings: {},
      content: {
        headline: 'Career Milestones',
        subheadline: 'Track record of engineering roles and technical achievements.',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'default-contact',
      pageId: 'home',
      blockType: 'contact_cta',
      orderIndex: 5,
      isVisible: true,
      settings: {},
      content: {
        headline: 'Have a project or opportunity in mind?',
        description: 'Available for technical consulting, architecture, and engineering roles.',
        buttonLabel: 'Initiate Contact',
        buttonUrl: 'mailto:paul@example.com',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  return (
    <PageLayout
      seoTitle={page?.seoTitle || undefined}
      seoDescription={page?.seoDescription || undefined}
    >
      {hasBlocks ? (
        <BlockRenderer blocks={page.blocks} />
      ) : (
        <BlockRenderer blocks={defaultBlocks} />
      )}
    </PageLayout>
  );
};
