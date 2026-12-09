import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { fetchBlogPosts } from '../../lib/api';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Clock, ArrowRight } from 'lucide-react';

export interface RelatedArticlesProps {
  currentPostId: string;
  categoryId?: string | null;
}

export const RelatedArticles: React.FC<RelatedArticlesProps> = ({ currentPostId, categoryId }) => {
  const { data: posts = [] } = useQuery({
    queryKey: ['blog-posts-related', categoryId],
    queryFn: () => fetchBlogPosts({ limit: 6 }),
  });

  // Filter out current post, prioritize same category
  const filtered = posts.filter((p) => p.id !== currentPostId);
  const sameCategory = categoryId ? filtered.filter((p) => p.categoryId === categoryId) : [];
  const otherPosts = filtered.filter((p) => p.categoryId !== categoryId);
  const related = [...sameCategory, ...otherPosts].slice(0, 3);

  if (related.length === 0) {
    return null;
  }

  return (
    <section className="mt-16 pt-12 border-t border-border">
      <h3 className="text-h3 font-display font-semibold text-text-base mb-8">
        Related Articles
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {related.map((post) => (
          <Card key={post.id} hover className="flex flex-col justify-between bg-surface">
            <div>
              {post.category && (
                <div className="mb-2">
                  <Badge variant="outline">{post.category.name}</Badge>
                </div>
              )}

              <Link to={`/blog/${post.slug}`}>
                <h4 className="text-body font-display font-semibold text-text-base hover:text-primary transition-colors line-clamp-2">
                  {post.title}
                </h4>
              </Link>

              {post.excerpt && (
                <p className="text-caption text-text-muted mt-2 line-clamp-2">
                  {post.excerpt}
                </p>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-caption text-text-muted">
              {post.readingTimeMinutes && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {post.readingTimeMinutes} min
                </span>
              )}

              <Link
                to={`/blog/${post.slug}`}
                className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
              >
                Read <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
};

