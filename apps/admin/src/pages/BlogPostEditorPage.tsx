import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { BlogPost, BlogCategory, BlogTag, ApiResponse } from '@portfolio/types';
import { MediaPickerModal } from '../components/media/MediaPickerModal';
import { RevisionHistoryDrawer } from '../components/revisions/RevisionHistoryDrawer';
import {
  ArrowLeft,
  Save,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  History,
  Clock,
  Eye,
  Edit3,
  Tag as TagIcon,
  Sparkles,
} from 'lucide-react';

export const BlogPostEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write');
  const [revisionDrawerOpen, setRevisionDrawerOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formData, setFormData] = useState<{
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    featuredImage: string;
    categoryId: string;
    status: 'draft' | 'published' | 'archived';
    seoTitle: string;
    seoDescription: string;
    tagIds: string[];
  }>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featuredImage: '',
    categoryId: '',
    status: 'draft',
    seoTitle: '',
    seoDescription: '',
    tagIds: [],
  });

  // Fetch Categories
  const { data: categories = [] } = useQuery({
    queryKey: ['blog-categories'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<BlogCategory[]>>('/blog/categories');
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
  });

  // Fetch Tags
  const { data: tags = [] } = useQuery({
    queryKey: ['blog-tags'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<BlogTag[]>>('/blog/tags');
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
  });

  // Fetch Post if editing
  const { data: post, isLoading: isPostLoading } = useQuery({
    queryKey: ['blog-post', id],
    queryFn: async () => {
      if (isNew) return null;
      const { data } = await api.get<ApiResponse<BlogPost>>(`/blog/posts/${id}`);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    enabled: !isNew,
  });

  useEffect(() => {
    if (post) {
      setFormData({
        title: post.title || '',
        slug: post.slug || '',
        excerpt: post.excerpt || '',
        content: post.content || '',
        featuredImage: post.featuredImage || '',
        categoryId: post.categoryId || '',
        status: (post.status === 'published' || post.status === 'archived' ? post.status : 'draft'),
        seoTitle: post.seoTitle || '',
        seoDescription: post.seoDescription || '',
        tagIds: post.tagIds || [],
      });
    }
  }, [post]);

  const saveMutation = useMutation({
    mutationFn: async (payload: typeof formData) => {
      if (isNew) {
        const { data } = await api.post<ApiResponse<BlogPost>>('/blog/posts', payload);
        if (!data.success) throw new Error(data.error.message);
        return data.data;
      } else {
        const { data } = await api.put<ApiResponse<BlogPost>>(`/blog/posts/${id}`, payload);
        if (!data.success) throw new Error(data.error.message);
        return data.data;
      }
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['blog-posts'] });
      queryClient.invalidateQueries({ queryKey: ['blog-post', id] });
      setStatusMessage({ type: 'success', text: `Article ${formData.status === 'published' ? 'published' : 'saved'} successfully!` });
      setTimeout(() => setStatusMessage(null), 3000);

      if (isNew && saved?.id) {
        navigate(`/blog/${saved.id}/edit`, { replace: true });
      }
    },
    onError: (err: any) => {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to save article' });
    },
  });

  const handleTitleChange = (val: string) => {
    setFormData((prev) => ({
      ...prev,
      title: val,
      slug: isNew ? val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : prev.slug,
    }));
  };

  const handleToggleTag = (tagId: string) => {
    setFormData((prev) => {
      const exists = prev.tagIds.includes(tagId);
      return {
        ...prev,
        tagIds: exists ? prev.tagIds.filter((t) => t !== tagId) : [...prev.tagIds, tagId],
      };
    });
  };

  const handleSave = (statusToSet?: 'draft' | 'published' | 'archived') => {
    if (!formData.title.trim()) {
      setStatusMessage({ type: 'error', text: 'Article title is required' });
      return;
    }
    const finalPayload = {
      ...formData,
      status: statusToSet || formData.status,
      categoryId: formData.categoryId || null,
      featuredImage: formData.featuredImage || null,
      excerpt: formData.excerpt || null,
      seoTitle: formData.seoTitle || null,
      seoDescription: formData.seoDescription || null,
    };
    saveMutation.mutate(finalPayload as any);
  };

  const readingTime = Math.max(1, Math.ceil(formData.content.trim().split(/\s+/).filter(Boolean).length / 200));

  if (!isNew && isPostLoading) {
    return (
      <div className="py-24 flex justify-center items-center text-text-muted">
        <Loader2 className="w-8 h-8 animate-spin mr-2" />
        Loading article details...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/blog')}
            className="p-2 text-text-muted hover:text-text rounded-lg hover:bg-border transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text">
              {isNew ? 'New Technical Article' : 'Edit Article'}
            </h1>
            <p className="text-xs text-text-muted flex items-center gap-2 mt-0.5">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                ~{readingTime} min read
              </span>
              <span>•</span>
              <span className="capitalize">{formData.status}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isNew && (
            <button
              type="button"
              onClick={() => setRevisionDrawerOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-surface border border-border hover:bg-border text-text transition-colors"
            >
              <History className="w-3.5 h-3.5" />
              Revisions
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSave('draft')}
            disabled={saveMutation.isPending}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-surface border border-border hover:bg-border text-text transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            Save Draft
          </button>

          <button
            type="button"
            onClick={() => handleSave('published')}
            disabled={saveMutation.isPending}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-primary hover:bg-primary/90 text-white shadow-sm transition-all"
          >
            {saveMutation.isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            Publish
          </button>
        </div>
      </div>

      {/* Notifications */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span className="text-sm font-medium">{statusMessage.text}</span>
        </div>
      )}

      {/* Main Grid: Editor on left, Sidebar metadata on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editor Main Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* Title & Slug */}
          <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-4">
            <div>
              <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                Article Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Scaling Distributed Microservices with Event-Driven Architectures"
                className="w-full px-3.5 py-2.5 text-base font-semibold bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                URL Slug *
              </label>
              <div className="flex items-center gap-1 font-mono text-xs text-text-muted bg-background border border-border rounded-lg px-3 py-2">
                <span>/blog/</span>
                <input
                  type="text"
                  required
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="flex-1 bg-transparent text-text focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                Short Excerpt
              </label>
              <textarea
                rows={2}
                value={formData.excerpt}
                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                placeholder="A concise summary displayed on post cards and preview feeds."
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {/* Content Editor with Write / Preview Tabs */}
          <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="p-3 border-b border-border bg-background flex items-center justify-between">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('write')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    activeTab === 'write'
                      ? 'bg-surface text-text shadow-xs border border-border'
                      : 'text-text-muted hover:text-text'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Markdown Editor
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    activeTab === 'preview'
                      ? 'bg-surface text-text shadow-xs border border-border'
                      : 'text-text-muted hover:text-text'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Live Preview
                </button>
              </div>

              <span className="text-[11px] text-text-muted font-mono">
                {formData.content.trim().split(/\s+/).filter(Boolean).length} words
              </span>
            </div>

            {activeTab === 'write' ? (
              <textarea
                rows={18}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Write your article content using standard Markdown syntax (headings, code blocks, lists, quotes)..."
                className="w-full p-5 text-sm bg-surface text-text focus:outline-none font-mono leading-relaxed resize-y"
              />
            ) : (
              <div className="p-6 prose dark:prose-invert max-w-none min-h-[300px] text-text text-sm leading-relaxed whitespace-pre-wrap font-sans">
                {formData.content || <span className="italic text-text-muted">Nothing to preview yet.</span>}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Metadata Column */}
        <div className="lg:col-span-4 space-y-5">
          {/* Publication Status */}
          <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-semibold text-text uppercase tracking-wider">Publishing Status</h3>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value as 'draft' | 'published' | 'archived' })
              }
              className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="draft">Draft (Unpublished)</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Featured Image */}
          <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-semibold text-text uppercase tracking-wider">Featured Image</h3>
            {formData.featuredImage ? (
              <div className="space-y-2">
                <img
                  src={formData.featuredImage}
                  alt="Featured"
                  className="w-full h-36 object-cover rounded-lg border border-border"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="flex-1 py-1.5 text-xs font-medium rounded-lg bg-background border border-border hover:bg-border text-text transition-colors"
                  >
                    Replace Image
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, featuredImage: '' })}
                    className="px-3 py-1.5 text-xs text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="w-full py-8 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center text-text-muted hover:text-text hover:border-primary/50 transition-colors"
              >
                <ImageIcon className="w-8 h-8 opacity-40 mb-1" />
                <span className="text-xs font-medium">Select Cover Image</span>
              </button>
            )}
          </div>

          {/* Category & Tags */}
          <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-xs font-semibold text-text uppercase tracking-wider mb-2">Category</h3>
              <select
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-text uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <TagIcon className="w-3.5 h-3.5 text-primary" />
                Tags ({formData.tagIds.length})
              </h3>
              {tags.length === 0 ? (
                <p className="text-xs text-text-muted italic">No tags defined yet.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1">
                  {tags.map((t) => {
                    const isSelected = formData.tagIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleToggleTag(t.id)}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-mono transition-colors ${
                          isSelected
                            ? 'bg-primary text-white border-primary'
                            : 'bg-background border-border text-text-muted hover:text-text'
                        }`}
                      >
                        #{t.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* SEO Metadata */}
          <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-semibold text-text uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              SEO Customization
            </h3>
            <div>
              <label className="block text-[11px] text-text-muted mb-1">Custom Meta Title</label>
              <input
                type="text"
                value={formData.seoTitle}
                onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                placeholder="Defaults to article title"
                className="w-full px-2.5 py-1.5 text-xs bg-background border border-border rounded text-text"
              />
            </div>
            <div>
              <label className="block text-[11px] text-text-muted mb-1">Custom Meta Description</label>
              <textarea
                rows={2}
                value={formData.seoDescription}
                onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                placeholder="Defaults to excerpt"
                className="w-full px-2.5 py-1.5 text-xs bg-background border border-border rounded text-text"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => {
          setFormData({ ...formData, featuredImage: asset.cloudinaryUrl });
          setPickerOpen(false);
        }}
        title="Select Featured Article Image"
      />

      {/* Revision History Drawer */}
      {!isNew && (
        <RevisionHistoryDrawer
          isOpen={revisionDrawerOpen}
          onClose={() => setRevisionDrawerOpen(false)}
          entityType="blog_post"
          entityId={id!}
          onRestoreSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['blog-post', id] });
            setRevisionDrawerOpen(false);
          }}
        />
      )}
    </div>
  );
};
