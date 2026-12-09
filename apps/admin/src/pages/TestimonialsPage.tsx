import React, { useState } from 'react';
import { useContentList, useContentMutations } from '../hooks/useContent';
import type { Testimonial } from '@portfolio/types';
import { StatusBadge } from '../components/content/StatusBadge';
import { ConfirmDialog } from '../components/content/ConfirmDialog';
import { Quote, Plus, Edit2, Trash2, Loader2, X, Star, ExternalLink } from 'lucide-react';

export const TestimonialsPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Testimonial | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: testimonials = [], isLoading } = useContentList<Testimonial>('testimonials');
  const { create, update, remove, isCreating, isUpdating, isDeleting } = useContentMutations<
    Testimonial,
    Partial<Testimonial>,
    Partial<Testimonial>
  >('testimonials');

  const [formData, setFormData] = useState({
    personName: '',
    position: '',
    company: '',
    testimonial: '',
    photo: '',
    sourceUrl: '',
    featured: false,
    status: 'published' as Testimonial['status'],
    displayOrder: 0,
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      personName: '',
      position: '',
      company: '',
      testimonial: '',
      photo: '',
      sourceUrl: '',
      featured: false,
      status: 'published',
      displayOrder: testimonials.length,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: Testimonial) => {
    setEditingItem(item);
    setFormData({
      personName: item.personName,
      position: item.position,
      company: item.company,
      testimonial: item.testimonial,
      photo: item.photo || '',
      sourceUrl: item.sourceUrl || '',
      featured: item.featured,
      status: item.status,
      displayOrder: item.displayOrder,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      photo: formData.photo || null,
      sourceUrl: formData.sourceUrl || null,
    };

    try {
      if (editingItem) {
        await update({ id: editingItem.id, payload });
      } else {
        await create(payload);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving testimonial:', err);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await remove(deletingId);
      setDeletingId(null);
    } catch (err) {
      console.error('Error deleting testimonial:', err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-base">Testimonials & Proof</h1>
          <p className="mt-1 text-xs text-text-muted">
            Manage genuine recommendations, client feedback, and peer endorsements.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-primary-dark transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>New Testimonial</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : testimonials.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-elevated text-text-muted">
              <Quote className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-text-base">No testimonials added</h3>
            <p className="mt-1 text-xs text-text-muted">Add verified quotes from colleagues or clients.</p>
            <button
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Testimonial</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-elevated text-text-muted uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Author</th>
                  <th className="py-3 px-4">Testimonial</th>
                  <th className="py-3 px-4">Featured</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {testimonials.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-elevated/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-text-base">{item.personName}</div>
                      <div className="text-[11px] text-text-muted">
                        {item.position}, {item.company}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-text-muted max-w-sm truncate italic">
                      &ldquo;{item.testimonial}&rdquo;
                    </td>
                    <td className="py-3.5 px-4">
                      {item.featured ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-highlight">
                          <Star className="h-3 w-3 fill-highlight" />
                          <span>Featured</span>
                        </span>
                      ) : (
                        <span className="text-text-muted">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(item)}
                          className="rounded-lg p-1.5 text-text-muted hover:bg-surface-elevated hover:text-text-base"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingId(item.id)}
                          className="rounded-lg p-1.5 text-text-muted hover:bg-error/10 hover:text-error"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-border/80 pb-4 mb-5">
              <h2 className="text-base font-bold text-text-base">
                {editingItem ? 'Edit Testimonial' : 'Add New Testimonial'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-text-muted hover:bg-surface-elevated hover:text-text-base"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-text-base mb-1.5">Person Name *</label>
                <input
                  type="text"
                  required
                  value={formData.personName}
                  onChange={(e) => setFormData({ ...formData, personName: e.target.value })}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Position *</label>
                  <input
                    type="text"
                    required
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="e.g. VP of Engineering"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Company *</label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g. Stripe / Fintech Corp"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-text-base mb-1.5">Testimonial Quote *</label>
                <textarea
                  rows={4}
                  required
                  value={formData.testimonial}
                  onChange={(e) => setFormData({ ...formData, testimonial: e.target.value })}
                  placeholder="Paul's engineering expertise and attention to detail transformed our project..."
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Photo URL</label>
                  <input
                    type="url"
                    value={formData.photo}
                    onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Verification / LinkedIn URL</label>
                  <input
                    type="url"
                    value={formData.sourceUrl}
                    onChange={(e) => setFormData({ ...formData, sourceUrl: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="rounded border-border text-primary focus:ring-primary h-4 w-4"
                  />
                  <span className="font-semibold text-text-base">Feature on Homepage</span>
                </label>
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
                  <span>{editingItem ? 'Save Changes' : 'Create Testimonial'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        title="Delete Testimonial"
        message="Are you sure you want to remove this recommendation?"
        confirmLabel="Delete Testimonial"
        isDestructive
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};

