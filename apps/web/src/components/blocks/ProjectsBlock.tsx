import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import type { PageBlock } from '@portfolio/types';
import { fetchProjects } from '../../lib/api';
import { SectionHeader } from '../ui/SectionHeader';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ExternalLink, Github, ArrowRight } from 'lucide-react';

export const ProjectsBlock: React.FC<{ block: PageBlock }> = ({ block }) => {
  const content = block.content || {};
  const headline = content.headline || 'Featured Projects';
  const subheadline = content.subheadline || 'A selection of systems, products, and architectures built recently.';
  const limit = content.limit || 6;

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => fetchProjects(),
  });

  const displayProjects = projects.slice(0, limit);

  return (
    <section id="projects" className="py-20 md:py-32 border-b border-border bg-surface">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Portfolio"
          title={headline}
          description={subheadline}
          align="center"
        />

        {isLoading ? (
          <div className="text-center py-12 text-text-muted">Loading projects...</div>
        ) : displayProjects.length === 0 ? (
          <div className="text-center py-12 text-text-muted">
            No published projects available at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayProjects.map((project) => (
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
                        {project.technologies.slice(0, 4).map((tech, i) => (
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

        <div className="mt-12 text-center">
          <Link to="/projects">
            <Button variant="secondary" size="md">
              View All Projects
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

