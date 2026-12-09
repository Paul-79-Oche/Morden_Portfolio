import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchBlogPost } from '../lib/api';
import { PageLayout } from '../components/layout/PageLayout';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { ReadingProgressBar } from '../components/blog/ReadingProgressBar';
import { MarkdownContent } from '../components/blog/MarkdownContent';
import { TableOfContents } from '../components/blog/TableOfContents';
import { SocialShare } from '../components/blog/SocialShare';
import { AuthorSignature } from '../components/blog/AuthorSignature';
import { RelatedArticles } from '../components/blog/RelatedArticles';
import { ArrowLeft, Calendar, Clock, User, Tag, ArrowUp } from 'lucide-react';

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [showBackToTop, setShowBackToTop] = useState(false);

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ['blog-post', slug],
    queryFn: () => fetchBlogPost(slug!),
    enabled: Boolean(slug),
  });

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) {
    return (
      <PageLayout>
        <div className="flex justify-center items-center min-h-[50vh]">
          <Spinner size="lg" />
        </div>
      </PageLayout>
    );
  }

  if (isError || !post) {
    return (
      <PageLayout seoTitle="Post Not Found">
        <div className="max-w-content mx-auto px-4 py-24 text-center">
          <h1 className="text-h2 font-display font-bold text-text-base mb-4">
            Article Not Found
          </h1>
          <p className="text-body text-text-muted mb-8">
            The article you are looking for does not exist or has been removed.
          </p>
          <Link to="/blog">
            <Button variant="secondary">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Blog
            </Button>
          </Link>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      seoTitle={post.title}
      seoDescription={post.excerpt || undefined}
      seoImage={post.featuredImage || undefined}
      seoType="article"
    >
      {/* Scroll Reading Progress Bar */}
      <ReadingProgressBar />

      <article className="py-12 md:py-20 max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation Breadcrumb & Top Share Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <Link
            to="/blog"
            className="inline-flex items-center text-body-sm font-medium text-text-muted hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Blog
          </Link>

          <SocialShare title={post.title} />
        </div>

        {/* Article Header */}
        <header className="max-w-4xl mb-12">
          {post.category && (
            <Badge variant="primary" className="mb-4">
              {post.category.name}
            </Badge>
          )}

          <h1 className="text-h1 sm:text-[48px] font-display font-bold text-text-base tracking-tight leading-[1.15] mb-6">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-body-lg text-text-muted leading-relaxed mb-6 font-medium">
              {post.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-5 text-caption text-text-muted pt-4 border-t border-border">
            {post.author && (
              <span className="flex items-center gap-1.5 font-medium text-text-base">
                <User className="w-4 h-4 text-primary" />
                {post.author.name}
              </span>
            )}

            {post.publishedAt && (
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {new Date(post.publishedAt).toLocaleDateString(undefined, {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            )}

            {post.readingTimeMinutes && (
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {post.readingTimeMinutes} min read
              </span>
            )}
          </div>
        </header>

        {/* Featured Image */}
        {post.featuredImage && (
          <div className="w-full max-w-4xl mb-16 rounded-xl overflow-hidden border border-border shadow-md">
            <img
              src={post.featuredImage}
              alt={post.title}
              className="w-full h-auto object-cover max-h-[500px]"
              loading="lazy"
              decoding="async"
            />
          </div>
        )}

        {/* 2-Column Content Layout: Main Article (left) + Table of Contents (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Article Content */}
          <div className="lg:col-span-8">
            {/* Formatted Markdown Content */}
            <div className="prose-content">
              <MarkdownContent content={post.content} />
            </div>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="mt-12 pt-6 border-t border-border flex items-center gap-2 flex-wrap">
                <span className="text-caption font-semibold uppercase tracking-wider text-text-muted flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5" /> Tags:
                </span>
                {post.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="text-caption font-mono px-2.5 py-1 rounded-pill bg-surface border border-border text-text-muted"
                  >
                    #{tag.name}
                  </span>
                ))}
              </div>
            )}

            {/* Bottom Social Share */}
            <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
              <span className="text-body-sm font-medium text-text-base">
                Found this helpful?
              </span>
              <SocialShare title={post.title} />
            </div>

            {/* Author Profile Signature */}
            <AuthorSignature />

            {/* Related Articles */}
            <RelatedArticles currentPostId={post.id} categoryId={post.categoryId} />
          </div>

          {/* Sticky Table of Contents Sidebar */}
          <aside className="hidden lg:block lg:col-span-4">
            <TableOfContents content={post.content} />
          </aside>
        </div>
      </article>

      {/* Floating Back to Top Button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 p-3 rounded-full bg-primary text-white shadow-lg hover:bg-primary-dark transition-all duration-normal z-40 focus:outline-none"
          title="Back to Top"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </PageLayout>
  );
};
