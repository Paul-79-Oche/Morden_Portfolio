import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { fetchBlogPosts } from '../lib/api';
import { PageLayout } from '../components/layout/PageLayout';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { Calendar, Clock, ArrowRight, Search, X } from 'lucide-react';

export const BlogPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const { data: posts = [], isLoading, isError } = useQuery({
    queryKey: ['blog-posts'],
    queryFn: () => fetchBlogPosts({ limit: 50 }),
  });

  // Extract unique categories
  const categories = Array.from(
    new Set(posts.map((p) => p.category?.name).filter(Boolean))
  ) as string[];

  // Filter posts by search query & category
  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      selectedCategory === 'all' || post.category?.name === selectedCategory;

    if (!matchesCategory) return false;

    if (!searchQuery.trim()) return true;

    const q = searchQuery.toLowerCase();
    const titleMatch = post.title.toLowerCase().includes(q);
    const excerptMatch = post.excerpt?.toLowerCase().includes(q) || false;
    const tagMatch = post.tags?.some((t) => t.name.toLowerCase().includes(q)) || false;

    return titleMatch || excerptMatch || tagMatch;
  });

  return (
    <PageLayout
      seoTitle="Blog"
      seoDescription="Technical thoughts, engineering deep dives, and architectural insights by Paul Augustine Owoicho."
    >
      <div className="py-16 md:py-24 max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Writing & Insights"
          title="Engineering Blog"
          description="Articles on software engineering, distributed systems, clean architecture, and modern web development."
          align="center"
        />

        {/* Search & Category Filter Controls */}
        <div className="max-w-2xl mx-auto mb-12 space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles by title, topic, or keyword..."
              className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-surface border border-border text-text-base text-body-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-sm placeholder:text-text-muted"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-base"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          {categories.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3.5 py-1.5 rounded-pill text-caption font-medium transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-primary text-white shadow-xs'
                    : 'bg-surface border border-border text-text-muted hover:text-text-base'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-pill text-caption font-medium transition-colors ${
                    selectedCategory === cat
                      ? 'bg-primary text-white shadow-xs'
                      : 'bg-surface border border-border text-text-muted hover:text-text-base'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content Listing */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : isError ? (
          <div className="text-center py-16 text-text-muted">
            Failed to load blog posts. Please check back later.
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-20 text-text-muted">
            <p className="text-body mb-4">No articles found matching your criteria.</p>
            {(searchQuery || selectedCategory !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="text-body-sm text-primary font-medium hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post) => (
              <Card key={post.id} hover className="flex flex-col h-full bg-background">
                {post.featuredImage && (
                  <div className="aspect-video w-full overflow-hidden rounded-md mb-4 bg-muted border border-border">
                    <img
                      src={post.featuredImage}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-slow hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                )}

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 text-caption text-text-muted mb-3">
                      {post.publishedAt && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(post.publishedAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                      {post.readingTimeMinutes && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {post.readingTimeMinutes} min read
                        </span>
                      )}
                    </div>

                    <Link to={`/blog/${post.slug}`}>
                      <h3 className="text-h4 font-display font-semibold text-text-base hover:text-primary transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                    </Link>

                    {post.excerpt && (
                      <p className="text-body-sm text-text-muted mt-2 line-clamp-3">
                        {post.excerpt}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                    {post.category ? (
                      <Badge variant="outline">{post.category.name}</Badge>
                    ) : (
                      <span />
                    )}

                    <Link
                      to={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1 text-body-sm font-medium text-primary hover:text-primary-dark transition-colors"
                    >
                      Read Article <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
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
