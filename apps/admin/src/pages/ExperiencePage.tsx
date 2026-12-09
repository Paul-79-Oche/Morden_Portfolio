import React, { useState } from 'react';
import { useContentList, useContentMutations } from '../hooks/useContent';
import type { Experience } from '@portfolio/types';
import { ConfirmDialog } from '../components/content/ConfirmDialog';
import { History, Plus, Edit2, Trash2, Loader2, X, Calendar, MapPin } from 'lucide-react';

export const ExperiencePage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Experience | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: experiences = [], isLoading } = useContentList<Experience>('experience');
  const { create, update, remove, isCreating, isUpdating, isDeleting } = useContentMutations<
    Experience,
    Partial<Experience>,
    Partial<Experience>
  >('experience');

  const [formData, setFormData] = useState({
    company: '',
    position: '',
    location: '',
    startDate: '',
    endDate: '',
    currentPosition: false,
    description: '',
    achievements: '',
    technologies: '',
    displayOrder: 0,
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      company: '',
      position: '',
      location: '',
      startDate: '',
      endDate: '',
      currentPosition: false,
      description: '',
      achievements: '',
      technologies: '',
      displayOrder: experiences.length,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: Experience) => {
    setEditingItem(item);
    setFormData({
      company: item.company,
      position: item.position,
      location: item.location || '',
      startDate: item.startDate,
      endDate: item.endDate || '',
      currentPosition: item.currentPosition,
      description: item.description,
      achievements: (item.achievements || []).join('\n'),
      technologies: (item.technologies || []).join(', '),
      displayOrder: item.displayOrder,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      location: formData.location || null,
      endDate: formData.currentPosition ? null : formData.endDate || null,
      achievements: formData.achievements
        .split('\n')
        .map((a) => a.trim())
        .filter(Boolean),
      technologies: formData.technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    try {
      if (editingItem) {
        await update({ id: editingItem.id, payload });
      } else {
        await create(payload);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving experience:', err);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await remove(deletingId);
      setDeletingId(null);
    } catch (err) {
      console.error('Error deleting experience:', err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col md:flex-row md:items-md-center md:justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-base">Professional Experience</h1>
          <p className="mt-1 text-xs text-text-muted">
            Track your employment history, technical engineering roles, and career accomplishments.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-primary-dark transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>New Experience</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : experiences.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-elevated text-text-muted">
              <History className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-text-base">No experience recorded</h3>
            <p className="mt-1 text-xs text-text-muted">Add your past and current roles to populate your career timeline.</p>
            <button
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Role</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-elevated text-text-muted uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Position & Company</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Technologies</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {experiences.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-elevated/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-text-base">{item.position}</div>
                      <div className="text-[11px] text-text-muted font-medium">{item.company}</div>
                    </td>
                    <td className="py-3.5 px-4 text-text-muted whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-text-muted/60" />
                        <span>
                          {item.startDate} &rarr; {item.currentPosition ? 'Present' : item.endDate || '—'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-text-muted">
                      {item.location ? (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-text-muted/60" />
                          <span>{item.location}</span>
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-text-muted max-w-xs truncate">
                      {(item.technologies || []).join(', ') || '—'}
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
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-border/80 pb-4 mb-5">
              <h2 className="text-base font-bold text-text-base">
                {editingItem ? 'Edit Experience' : 'Add Experience Entry'}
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
                  <label className="block font-semibold text-text-base mb-1.5">Position / Role *</label>
                  <input
                    type="text"
                    required
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="e.g. Senior Software Engineer"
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
                    placeholder="e.g. Acme Technologies"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Location</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Remote / Lagos, Nigeria"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Start Date *</label>
                  <input
                    type="text"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    placeholder="e.g. Jan 2022"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block font-semibold text-text-base mb-1.5">End Date</label>
                  <input
                    type="text"
                    disabled={formData.currentPosition}
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    placeholder="e.g. Dec 2023"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none disabled:opacity-50"
                  />
                </div>

                <div className="pt-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.currentPosition}
                      onChange={(e) => setFormData({ ...formData, currentPosition: e.target.checked })}
                      className="rounded border-border text-primary focus:ring-primary h-4 w-4"
                    />
                    <span className="font-semibold text-text-base">Currently Working Here</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-text-base mb-1.5">Role Summary & Responsibilities *</label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Overview of your core engineering impact..."
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-text-base mb-1.5">Key Achievements (one per line)</label>
                <textarea
                  rows={3}
                  value={formData.achievements}
                  onChange={(e) => setFormData({ ...formData, achievements: e.target.value })}
                  placeholder="Architected migration reducing latency by 45%&#10;Built automated CI/CD pipeline"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-text-base mb-1.5">Technologies Used (comma separated)</label>
                <input
                  type="text"
                  value={formData.technologies}
                  onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                  placeholder="TypeScript, React, Node.js, Docker, AWS"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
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
                  <span>{editingItem ? 'Save Changes' : 'Create Entry'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        title="Delete Experience"
        message="Are you sure you want to delete this career entry?"
        confirmLabel="Delete Experience"
        isDestructive
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};

