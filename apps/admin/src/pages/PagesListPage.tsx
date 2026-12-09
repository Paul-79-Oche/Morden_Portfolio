import React, { useState } from 'react';
import { useContentList, useContentMutations } from '../hooks/useContent';
import type { Page } from '@portfolio/types';
import { StatusBadge } from '../components/content/StatusBadge';
import { ConfirmDialog } from '../components/content/ConfirmDialog';
import { Link } from 'react-router-dom';
import {
  FileText,
  Plus,
  Home,
  Sliders,
  Edit2,
  Trash2,
  Loader2,
  X,
  Layers,
} from 'lucide-react';

export const PagesListPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<Page | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: pages = [], isLoading } = useContentList<Page>('pages');
  const { create, update, remove, isCreating, isUpdating, isDeleting } = useContentMutations<
    Page,
    Partial<Page>,
    Partial<Page>
  >('pages');

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    isHomepage: false,
    status: 'draft' as Page['status'],
    seoTitle: '',
    seoDescription: '',
  });

  const openCreateModal = () => {
    setEditingPage(null);
    setFormData({
      title: '',
      slug: '',
      excerpt: '',
      isHomepage: false,
      status: 'draft',
      seoTitle: '',
      seoDescription: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (page: Page) => {
    setEditingPage(page);
    setFormData({
      title: page.title,
      slug: page.slug,
      excerpt: page.excerpt || '',
      isHomepage: page.isHomepage,
      status: page.status,
      seoTitle: page.seoTitle || '',
      seoDescription: page.seoDescription || '',
    });
    setIsModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setFormData((prev) => ({
      ...prev,
      title: val,
      slug: !editingPage ? val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : prev.slug,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      excerpt: formData.excerpt || null,
      seoTitle: formData.seoTitle || null,
      seoDescription: formData.seoDescription || null,
    };

    try {
      if (editingPage) {
        await update({ id: editingPage.id, payload });
      } else {
        await create(payload);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving page:', err);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await remove(deletingId);
      setDeletingId(null);
    } catch (err) {
      console.error('Error deleting page:', err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-base">Website Pages</h1>
          <p className="mt-1 text-xs text-text-muted">
            Manage your homepage and custom pages assembled using the visual block builder.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-primary-dark transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>New Page</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : pages.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-elevated text-text-muted">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-text-base">No pages found</h3>
            <p className="mt-1 text-xs text-text-muted">Create your first custom page or homepage.</p>
            <button
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Page</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-elevated text-text-muted uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Page Title</th>
                  <th className="py-3 px-4">URL Slug</th>
                  <th className="py-3 px-4">Blocks</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {pages.map((page) => (
                  <tr key={page.id} className="hover:bg-surface-elevated/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-text-base">{page.title}</span>
                        {page.isHomepage && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                            <Home className="h-3 w-3" />
                            <span>HOMEPAGE</span>
                          </span>
                        )}
                      </div>
                      {page.excerpt && (
                        <div className="text-[11px] text-text-muted truncate max-w-sm mt-0.5">
                          {page.excerpt}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-text-muted text-[11px]">
                      /{page.slug}
                    </td>
                    <td className="py-3.5 px-4 text-text-muted">
                      <div className="inline-flex items-center gap-1 rounded-md bg-surface-elevated px-2 py-1 text-[11px] font-medium border border-border/60">
                        <Layers className="h-3 w-3 text-text-muted" />
                        <span>{page.blockCount || 0} blocks</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={page.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/pages/${page.id}/builder`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
                          title="Open Visual Page Builder"
                        >
                          <Sliders className="h-3.5 w-3.5" />
                          <span>Builder</span>
                        </Link>
                        <button
                          onClick={() => openEditModal(page)}
                          className="rounded-lg p-1.5 text-text-muted hover:bg-surface-elevated hover:text-text-base transition-colors"
                          title="Page Metadata Settings"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        {!page.isHomepage && (
                          <button
                            onClick={() => setDeletingId(page.id)}
                            className="rounded-lg p-1.5 text-text-muted hover:bg-error/10 hover:text-error transition-colors"
                            title="Delete Page"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-border/80 pb-4 mb-5">
              <h2 className="text-base font-bold text-text-base">
                {editingPage ? 'Edit Page Settings' : 'Create New Page'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-text-muted hover:bg-surface-elevated hover:text-text-base"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Page Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. Services, About"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Slug *</label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full font-mono rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-text-base mb-1.5">Excerpt / Summary</label>
                <textarea
                  rows={2}
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  placeholder="Short description for navigation and meta..."
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div className="pt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isHomepage}
                      onChange={(e) => setFormData({ ...formData, isHomepage: e.target.checked })}
                      className="rounded border-border text-primary focus:ring-primary h-4 w-4"
                    />
                    <span className="font-semibold text-text-base">Set as Homepage</span>
                  </label>
                </div>
              </div>

              <div className="pt-2 border-t border-border/80">
                <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider block mb-2">
                  SEO & Search Settings
                </span>
                <div className="space-y-3">
                  <div>
                    <label className="block font-medium text-text-muted mb-1">SEO Title</label>
                    <input
                      type="text"
                      value={formData.seoTitle}
                      onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                      placeholder="Title tag for Google & browsers"
                      className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-text-muted mb-1">SEO Description</label>
                    <input
                      type="text"
                      value={formData.seoDescription}
                      onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                      placeholder="Meta description snippet"
                      className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/80">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-text-base hover:bg-surface-elevated"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-primary-dark transition-all disabled:opacity-50"
                >
                  {(isCreating || isUpdating) && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{editingPage ? 'Save Changes' : 'Create Page'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        title="Delete Page"
        message="Are you sure you want to delete this page and all its content blocks?"
        confirmLabel="Delete Page"
        isDestructive
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};

