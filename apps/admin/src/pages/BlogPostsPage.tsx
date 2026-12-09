import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { BlogPost, BlogCategory, ApiResponse } from '@portfolio/types';
import { StatusBadge } from '../components/content/StatusBadge';
import { ConfirmDialog } from '../components/content/ConfirmDialog';
import {
  FileText,
  Plus,
  Search,
  Edit2,
  Trash2,
  Clock,
  Calendar,
  Layers,
  Filter,
  Loader2,
  ExternalLink,
} from 'lucide-react';

export const BlogPostsPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Fetch Categories for filter dropdown
  const { data: categories = [] } = useQuery({
    queryKey: ['blog-categories'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<BlogCategory[]>>('/blog/categories');
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
  });

  // Fetch Posts with query filters
  const { data: postsData, isLoading } = useQuery({
    queryKey: ['blog-posts', search, selectedCategory, selectedStatus],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (search) params.q = search;
      if (selectedCategory) params.categoryId = selectedCategory;
      if (selectedStatus) params.status = selectedStatus;

      const { data } = await api.get<ApiResponse<BlogPost[]>>('/blog/posts', { params });
      if (!data.success) throw new Error(data.error.message);
      return data;
    },
  });

  const posts = postsData?.data || [];

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<ApiResponse<BlogPost>>(`/blog/posts/${id}`);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blog-posts'] });
      setDeletingId(null);
    },
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            Blog Articles
          </h1>
          <p className="text-text-muted text-sm mt-1">
            Write, manage, and publish technical deep-dives, architectural case studies, and engineering tutorials.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/categories')}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg bg-surface hover:bg-border text-text border border-border transition-colors shadow-sm"
          >
            <Layers className="w-4 h-4 text-text-muted" />
            Manage Taxonomies
          </button>
          <button
            onClick={() => navigate('/blog/new')}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-primary hover:bg-primary/90 text-white shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            Write Article
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-surface border border-border rounded-xl p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full md:max-w-md">
          <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search articles by title, slug, or content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-1.5 text-xs text-text-muted">
            <Filter className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-xs bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Posts Table */}
      <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex justify-center items-center text-text-muted">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            Loading articles...
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16 p-6">
            <FileText className="w-12 h-12 text-text-muted mx-auto mb-3 opacity-30" />
            <h3 className="text-base font-semibold text-text">No articles found</h3>
            <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto">
              {search || selectedCategory || selectedStatus
                ? 'Try adjusting your search criteria or clear the filters.'
                : 'Share your thoughts, engineering insights, and tutorials with the community.'}
            </p>
            <button
              onClick={() => navigate('/blog/new')}
              className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Create First Article
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-background text-text-muted uppercase tracking-wider text-[11px] font-semibold border-b border-border">
                <tr>
                  <th className="py-3.5 px-4">Article</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Tags</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Published</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-background/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {post.featuredImage ? (
                          <img
                            src={post.featuredImage}
                            alt=""
                            className="w-10 h-10 rounded-lg object-cover border border-border flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-background border border-border flex items-center justify-center flex-shrink-0 text-text-muted">
                            <FileText className="w-5 h-5 opacity-40" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <button
                            onClick={() => navigate(`/blog/${post.id}/edit`)}
                            className="font-semibold text-text hover:text-primary transition-colors truncate block text-left text-sm"
                          >
                            {post.title}
                          </button>
                          <div className="flex items-center gap-2 text-xs text-text-muted mt-0.5">
                            <span className="font-mono text-[11px]">{post.slug}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1 text-[11px]">
                              <Clock className="w-3 h-3" />
                              {post.readingTimeMinutes || 1} min read
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {post.category ? (
                        <span className="px-2 py-0.5 rounded text-xs bg-border text-text font-medium">
                          {post.category.name}
                        </span>
                      ) : (
                        <span className="text-xs text-text-muted italic">Uncategorized</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {post.tags && post.tags.length > 0 ? (
                          post.tags.slice(0, 3).map((t) => (
                            <span
                              key={t.id}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-background border border-border text-text-muted font-mono"
                            >
                              #{t.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-text-muted">—</span>
                        )}
                        {(post.tags?.length || 0) > 3 && (
                          <span className="text-[10px] text-text-muted">
                            +{(post.tags?.length || 0) - 3}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge status={post.status} />
                    </td>

                    <td className="py-3.5 px-4 text-xs text-text-muted font-mono">
                      {post.publishedAt ? (
                        new Date(post.publishedAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })
                      ) : (
                        <span className="italic">Not published</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigate(`/blog/${post.id}/edit`)}
                          className="p-1.5 text-text-muted hover:text-text rounded-md hover:bg-border transition-colors"
                          title="Edit Article"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeletingId(post.id)}
                          className="p-1.5 text-text-muted hover:text-rose-500 rounded-md hover:bg-rose-500/10 transition-colors"
                          title="Delete Article"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deletingId !== null}
        title="Delete Blog Article"
        message="Are you sure you want to delete this article? This action cannot be undone."
        confirmLabel="Delete Article"
        isDestructive
        onConfirm={() => {
          if (deletingId) deleteMutation.mutate(deletingId);
        }}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};

