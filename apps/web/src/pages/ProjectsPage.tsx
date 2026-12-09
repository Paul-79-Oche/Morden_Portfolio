import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { fetchProjects } from '../lib/api';
import { PageLayout } from '../components/layout/PageLayout';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { Github, ExternalLink, ArrowRight } from 'lucide-react';

export const ProjectsPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const { data: projects = [], isLoading, isError } = useQuery({
    queryKey: ['projects'],
    queryFn: () => fetchProjects(),
  });

  // Extract unique categories
  const categories = Array.from(
    new Set(projects.map((p) => p.category?.name).filter(Boolean))
  ) as string[];

  const filteredProjects =
    selectedCategory === 'all'
      ? projects
      : projects.filter((p) => p.category?.name === selectedCategory);

  return (
    <PageLayout
      seoTitle="Projects"
      seoDescription="Detailed technical case studies and engineering projects by Paul Augustine Owoicho."
    >
      <div className="py-16 md:py-24 max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Portfolio"
          title="All Projects"
          description="A complete directory of technical projects, open-source work, and client systems."
          align="center"
        />

        {/* Category Filter */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-1.5 rounded-pill text-body-sm font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-primary text-white'
                  : 'bg-surface border border-border text-text-muted hover:text-text-base'
              }`}
            >
              All Projects
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-pill text-body-sm font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-primary text-white'
                    : 'bg-surface border border-border text-text-muted hover:text-text-base'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : isError ? (
          <div className="text-center py-16 text-text-muted">
            Failed to load projects. Please try again.
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-20 text-text-muted">
            No projects found in this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project) => (
              <Card key={project.id} hover className="flex flex-col h-full bg-background">
                {project.featuredImage && (
                  <div className="aspect-video w-full overflow-hidden rounded-md mb-4 bg-muted border border-border">
                    <img
                      src={project.featuredImage}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-slow hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                )}

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      {project.category && (
                        <Badge variant="primary">{project.category.name}</Badge>
                      )}
                    </div>

                    <Link to={`/projects/${project.slug}`}>
                      <h3 className="text-h4 font-display font-semibold text-text-base hover:text-primary transition-colors">
                        {project.title}
                      </h3>
                    </Link>

                    <p className="text-body-sm text-text-muted mt-2 line-clamp-3">
                      {project.shortDescription}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border">
                    {project.technologies && project.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {project.technologies.map((tech, i) => (
                          <span
                            key={i}
                            className="text-[11px] font-mono px-2 py-0.5 rounded bg-surface border border-border text-text-muted"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 text-body-sm font-medium text-primary hover:text-primary-dark transition-colors"
                      >
                        Case Study <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      <div className="flex items-center gap-2">
                        {project.repoUrl && (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-text-muted hover:text-text-base rounded hover:bg-surface transition-colors"
                            title="Source Code"
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-text-muted hover:text-text-base rounded hover:bg-surface transition-colors"
                            title="Live Demo"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  );
};

