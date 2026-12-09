import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchProject } from '../lib/api';
import { PageLayout } from '../components/layout/PageLayout';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { ArrowLeft, ExternalLink, Github, Calendar, User, Building } from 'lucide-react';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const { data: project, isLoading, isError } = useQuery({
    queryKey: ['project', slug],
    queryFn: () => fetchProject(slug!),
    enabled: Boolean(slug),
  });

  if (isLoading) {
    return (
      <PageLayout>
        <div className="flex justify-center items-center min-h-[50vh]">
          <Spinner size="lg" />
        </div>
      </PageLayout>
    );
  }

  if (isError || !project) {
    return (
      <PageLayout seoTitle="Project Not Found">
        <div className="max-w-content mx-auto px-4 py-24 text-center">
          <h1 className="text-h2 font-display font-bold text-text-base mb-4">
            Project Not Found
          </h1>
          <p className="text-body text-text-muted mb-8">
            The project you requested does not exist or has not been published yet.
          </p>
          <Link to="/projects">
            <Button variant="secondary">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Projects
            </Button>
          </Link>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      seoTitle={project.title}
      seoDescription={project.shortDescription}
      seoImage={project.featuredImage || undefined}
    >
      <article className="py-12 md:py-20 max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation Breadcrumb */}
        <div className="mb-8">
          <Link
            to="/projects"
            className="inline-flex items-center text-body-sm font-medium text-text-muted hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Projects
          </Link>
        </div>

        {/* Header */}
        <header className="max-w-3xl mb-12">
          {project.category && (
            <Badge variant="primary" className="mb-4">
              {project.category.name}
            </Badge>
          )}

          <h1 className="text-h1 md:text-display font-display font-bold text-text-base tracking-tight mb-6">
            {project.title}
          </h1>

          <p className="text-body-lg text-text-muted leading-relaxed mb-8">
            {project.shortDescription}
          </p>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-y border-border">
            {project.role && (
              <div>
                <span className="text-caption text-text-muted uppercase tracking-wider block mb-1">
                  Role
                </span>
                <span className="text-body-sm font-medium text-text-base flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-primary" />
                  {project.role}
                </span>
              </div>
            )}

            {project.client && (
              <div>
                <span className="text-caption text-text-muted uppercase tracking-wider block mb-1">
                  Client / Context
                </span>
                <span className="text-body-sm font-medium text-text-base flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-primary" />
                  {project.client}
                </span>
              </div>
            )}

            {(project.startDate || project.endDate) && (
              <div>
                <span className="text-caption text-text-muted uppercase tracking-wider block mb-1">
                  Timeline
                </span>
                <span className="text-body-sm font-medium text-text-base flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  {project.startDate || ''} {project.endDate ? `– ${project.endDate}` : ''}
                </span>
              </div>
            )}

            <div>
              <span className="text-caption text-text-muted uppercase tracking-wider block mb-1">
                Links
              </span>
              <div className="flex items-center gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-body-sm font-medium text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Demo <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-body-sm font-medium text-text-muted hover:text-text-base inline-flex items-center gap-1"
                  >
                    Code <Github className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Featured Image */}
        {project.featuredImage && (
          <div className="w-full max-w-4xl mx-auto mb-16 rounded-xl overflow-hidden border border-border shadow-md">
            <img
              src={project.featuredImage}
              alt={project.title}
              className="w-full h-auto object-cover"
              loading="lazy"
              decoding="async"
            />
          </div>
        )}

        {/* Case Study Content */}
        <div className="max-w-3xl mx-auto space-y-12">
          {project.challenge && (
            <section>
              <h2 className="text-h3 font-display font-semibold text-text-base mb-4">
                The Challenge
              </h2>
              <div className="text-body text-text-muted leading-relaxed whitespace-pre-line">
                {project.challenge}
              </div>
            </section>
          )}

          {project.solution && (
            <section>
              <h2 className="text-h3 font-display font-semibold text-text-base mb-4">
                Architecture & Solution
              </h2>
              <div className="text-body text-text-muted leading-relaxed whitespace-pre-line">
                {project.solution}
              </div>
            </section>
          )}

          {project.results && (
            <section>
              <h2 className="text-h3 font-display font-semibold text-text-base mb-4">
                Results & Impact
              </h2>
              <div className="text-body text-text-muted leading-relaxed whitespace-pre-line">
                {project.results}
              </div>
            </section>
          )}

          {project.longDescription && (
            <section>
              <h2 className="text-h3 font-display font-semibold text-text-base mb-4">
                Overview
              </h2>
              <div className="text-body text-text-muted leading-relaxed whitespace-pre-line">
                {project.longDescription}
              </div>
            </section>
          )}

          {/* Technologies Stack */}
          {project.technologies && project.technologies.length > 0 && (
            <section className="pt-8 border-t border-border">
              <h3 className="text-caption font-semibold uppercase tracking-wider text-text-muted mb-4">
                Technologies Used
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech, i) => (
                  <span
                    key={i}
                    className="font-mono text-body-sm px-3 py-1 rounded bg-surface border border-border text-text-base"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </PageLayout>
  );
};
