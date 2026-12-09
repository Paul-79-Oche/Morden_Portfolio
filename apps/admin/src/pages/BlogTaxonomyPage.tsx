import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { BlogCategory, BlogTag, ApiResponse } from '@portfolio/types';
import { ConfirmDialog } from '../components/content/ConfirmDialog';
import {
  Layers,
  Tag as TagIcon,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Hash,
  FolderTree,
} from 'lucide-react';

export const BlogTaxonomyPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'categories' | 'tags'>('categories');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Category Modal State
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<BlogCategory | null>(null);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: '',
    description: '',
    displayOrder: 0,
  });

  // Tag Modal State
  const [tagModalOpen, setTagModalOpen] = useState(false);
  const [deletingTagId, setDeletingTagId] = useState<string | null>(null);
  const [tagForm, setTagForm] = useState({
    name: '',
    slug: '',
  });

  // ─── Categories Queries & Mutations ─────────────────────────────────────────
  const { data: categories = [], isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['blog-categories'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<BlogCategory[]>>('/blog/categories');
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
  });

  const saveCategoryMutation = useMutation({
    mutationFn: async (payload: typeof categoryForm) => {
      if (editingCategory) {
        const { data } = await api.put<ApiResponse<BlogCategory>>(`/blog/categories/${editingCategory.id}`, payload);
        if (!data.success) throw new Error(data.error.message);
        return data.data;
      } else {
        const { data } = await api.post<ApiResponse<BlogCategory>>('/blog/categories', payload);
        if (!data.success) throw new Error(data.error.message);
        return data.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blog-categories'] });
      setCategoryModalOpen(false);
      setStatusMessage({ type: 'success', text: `Category ${editingCategory ? 'updated' : 'created'} successfully!` });
      setTimeout(() => setStatusMessage(null), 3000);
    },
    onError: (err: any) => {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to save category' });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<ApiResponse<BlogCategory>>(`/blog/categories/${id}`);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blog-categories'] });
      setDeletingCategoryId(null);
      setStatusMessage({ type: 'success', text: 'Category removed' });
      setTimeout(() => setStatusMessage(null), 3000);
    },
    onError: (err: any) => {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to delete category' });
    },
  });

  // ─── Tags Queries & Mutations ───────────────────────────────────────────────
  const { data: tags = [], isLoading: isTagsLoading } = useQuery({
    queryKey: ['blog-tags'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<BlogTag[]>>('/blog/tags');
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
  });

  const createTagMutation = useMutation({
    mutationFn: async (payload: typeof tagForm) => {
      const { data } = await api.post<ApiResponse<BlogTag>>('/blog/tags', payload);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blog-tags'] });
      setTagModalOpen(false);
      setStatusMessage({ type: 'success', text: 'Tag created successfully!' });
      setTimeout(() => setStatusMessage(null), 3000);
    },
    onError: (err: any) => {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to create tag' });
    },
  });

  const deleteTagMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<ApiResponse<BlogTag>>(`/blog/tags/${id}`);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blog-tags'] });
      setDeletingTagId(null);
      setStatusMessage({ type: 'success', text: 'Tag removed' });
      setTimeout(() => setStatusMessage(null), 3000);
    },
    onError: (err: any) => {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to delete tag' });
    },
  });

  // ─── Handlers ──────────────────────────────────────────────────────────────
  const openAddCategory = () => {
    setEditingCategory(null);
    setCategoryForm({
      name: '',
      slug: '',
      description: '',
      displayOrder: categories.length,
    });
    setCategoryModalOpen(true);
  };

  const openEditCategory = (c: BlogCategory) => {
    setEditingCategory(c);
    setCategoryForm({
      name: c.name,
      slug: c.slug,
      description: c.description || '',
      displayOrder: c.displayOrder,
    });
    setCategoryModalOpen(true);
  };

  const openAddTag = () => {
    setTagForm({ name: '', slug: '' });
    setTagModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text flex items-center gap-2">
            <FolderTree className="w-6 h-6 text-primary" />
            Taxonomies & Categorization
          </h1>
          <p className="text-text-muted text-sm mt-1">
            Organize technical articles with hierarchical categories and keyword tags.
          </p>
        </div>

        {activeTab === 'categories' ? (
          <button
            onClick={openAddCategory}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-primary hover:bg-primary/90 text-white shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            New Category
          </button>
        ) : (
          <button
            onClick={openAddTag}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-primary hover:bg-primary/90 text-white shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            New Tag
          </button>
        )}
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

      {/* Tabs */}
      <div className="flex border-b border-border gap-2">
        <button
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'categories'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          <Layers className="w-4 h-4" />
          Categories ({categories.length})
        </button>
        <button
          onClick={() => setActiveTab('tags')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'tags'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          <Hash className="w-4 h-4" />
          Tags ({tags.length})
        </button>
      </div>

      {/* Tab Content: Categories */}
      {activeTab === 'categories' && (
        <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
          {isCategoriesLoading ? (
            <div className="py-16 flex justify-center items-center text-text-muted">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Loading categories...
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-16 p-6">
              <Layers className="w-12 h-12 text-text-muted mx-auto mb-3 opacity-30" />
              <h3 className="text-base font-semibold text-text">No categories yet</h3>
              <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto">
                Create categories to organize your engineering blog by disciplines like Backend, DevOps, or Frontend.
              </p>
              <button
                onClick={openAddCategory}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Category
              </button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="p-4 flex items-center justify-between hover:bg-background/50 transition-colors gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-text">{cat.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-border text-text-muted font-mono font-medium">
                        {cat.postCount || 0} articles
                      </span>
                    </div>
                    <div className="text-xs text-text-muted font-mono mt-0.5">/{cat.slug}</div>
                    {cat.description && (
                      <p className="text-xs text-text-muted mt-1 line-clamp-1">{cat.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditCategory(cat)}
                      className="p-1.5 text-text-muted hover:text-text rounded-md hover:bg-border transition-colors"
                      title="Edit Category"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeletingCategoryId(cat.id)}
                      className="p-1.5 text-text-muted hover:text-rose-500 rounded-md hover:bg-rose-500/10 transition-colors"
                      title="Delete Category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Tags */}
      {activeTab === 'tags' && (
        <div className="bg-surface border border-border rounded-xl p-6 shadow-sm">
          {isTagsLoading ? (
            <div className="py-16 flex justify-center items-center text-text-muted">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Loading tags...
            </div>
          ) : tags.length === 0 ? (
            <div className="text-center py-16">
              <Hash className="w-12 h-12 text-text-muted mx-auto mb-3 opacity-30" />
              <h3 className="text-base font-semibold text-text">No tags defined</h3>
              <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto">
                Add granular keyword tags like #typescript, #docker, or #postgresql to enhance discoverability.
              </p>
              <button
                onClick={openAddTag}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add First Tag
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {tags.map((tag) => (
                <div
                  key={tag.id}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background border border-border group hover:border-primary/50 transition-colors"
                >
                  <span className="font-mono text-xs font-medium text-text">#{tag.name}</span>
                  <span className="text-[10px] text-text-muted font-mono bg-surface px-1.5 py-0.5 rounded border border-border">
                    {tag.postCount || 0}
                  </span>
                  <button
                    onClick={() => setDeletingTagId(tag.id)}
                    className="text-text-muted hover:text-rose-500 transition-colors p-0.5"
                    title="Delete Tag"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Category Add/Edit Modal */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-surface border border-border rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-base font-semibold text-text">
                {editingCategory ? 'Edit Category' : 'New Category'}
              </h3>
              <button
                onClick={() => setCategoryModalOpen(false)}
                className="text-text-muted hover:text-text text-sm p-1"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveCategoryMutation.mutate(categoryForm);
              }}
              className="p-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={categoryForm.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setCategoryForm({
                      ...categoryForm,
                      name,
                      slug: !editingCategory ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : categoryForm.slug,
                    });
                  }}
                  placeholder="e.g. System Architecture"
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                  Slug *
                </label>
                <input
                  type="text"
                  required
                  value={categoryForm.slug}
                  onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  placeholder="Category description for header summaries and meta tags."
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="px-3 py-2 text-sm font-medium text-text-muted hover:text-text rounded-lg hover:bg-border transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveCategoryMutation.isPending}
                  className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  {editingCategory ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tag Add Modal */}
      {tagModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-surface border border-border rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-base font-semibold text-text">New Tag</h3>
              <button
                onClick={() => setTagModalOpen(false)}
                className="text-text-muted hover:text-text text-sm p-1"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createTagMutation.mutate(tagForm);
              }}
              className="p-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                  Tag Name *
                </label>
                <input
                  type="text"
                  required
                  value={tagForm.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setTagForm({
                      name,
                      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
                    });
                  }}
                  placeholder="e.g. microservices"
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                  Slug *
                </label>
                <input
                  type="text"
                  required
                  value={tagForm.slug}
                  onChange={(e) => setTagForm({ ...tagForm, slug: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setTagModalOpen(false)}
                  className="px-3 py-2 text-sm font-medium text-text-muted hover:text-text rounded-lg hover:bg-border transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createTagMutation.isPending}
                  className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Create Tag
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Category Dialog */}
      <ConfirmDialog
        isOpen={deletingCategoryId !== null}
        title="Delete Blog Category"
        message="Are you sure you want to delete this category? Associated articles will be converted to uncategorized."
        confirmLabel="Delete Category"
        isDestructive
        onConfirm={() => {
          if (deletingCategoryId) deleteCategoryMutation.mutate(deletingCategoryId);
        }}
        onCancel={() => setDeletingCategoryId(null)}
      />

      {/* Delete Tag Dialog */}
      <ConfirmDialog
        isOpen={deletingTagId !== null}
        title="Delete Tag"
        message="Are you sure you want to delete this tag? It will be removed from all associated articles."
        confirmLabel="Delete Tag"
        isDestructive
        onConfirm={() => {
          if (deletingTagId) deleteTagMutation.mutate(deletingTagId);
        }}
        onCancel={() => setDeletingTagId(null)}
      />
    </div>
  );
};

