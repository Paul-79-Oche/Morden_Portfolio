import React, { useState } from 'react';
import { useContentList, useContentMutations } from '../hooks/useContent';
import type { Skill, SkillCategory } from '@portfolio/types';
import { StatusBadge } from '../components/content/StatusBadge';
import { ConfirmDialog } from '../components/content/ConfirmDialog';
import { Wrench, Plus, Edit2, Trash2, Loader2, X } from 'lucide-react';

export const SkillsPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Skill | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: skills = [], isLoading } = useContentList<Skill>('skills');
  const { data: categories = [] } = useContentList<SkillCategory>('skills/categories');
  const { create, update, remove, isCreating, isUpdating, isDeleting } = useContentMutations<
    Skill,
    Partial<Skill>,
    Partial<Skill>
  >('skills');

  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    icon: '',
    proficiency: 80,
    yearsExperience: 2,
    status: 'published' as Skill['status'],
    displayOrder: 0,
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      categoryId: categories[0]?.id || '',
      icon: '',
      proficiency: 80,
      yearsExperience: 2,
      status: 'published',
      displayOrder: skills.length,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (skill: Skill) => {
    setEditingItem(skill);
    setFormData({
      name: skill.name,
      categoryId: skill.categoryId || '',
      icon: skill.icon || '',
      proficiency: skill.proficiency || 80,
      yearsExperience: skill.yearsExperience || 1,
      status: skill.status,
      displayOrder: skill.displayOrder || 0,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      categoryId: formData.categoryId || null,
      icon: formData.icon || null,
      proficiency: Number(formData.proficiency),
      yearsExperience: Number(formData.yearsExperience),
    };

    try {
      if (editingItem) {
        await update({ id: editingItem.id, payload });
      } else {
        await create(payload);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving skill:', err);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await remove(deletingId);
      setDeletingId(null);
    } catch (err) {
      console.error('Error deleting skill:', err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-base">Technical Skills</h1>
          <p className="mt-1 text-xs text-text-muted">
            Manage your technology competencies, categorized skill sets, and experience levels.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-primary-dark transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>New Skill</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : skills.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-elevated text-text-muted">
              <Wrench className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-text-base">No skills listed</h3>
            <p className="mt-1 text-xs text-text-muted">Add technologies to populate your portfolio skills section.</p>
            <button
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Skill</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-elevated text-text-muted uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Skill Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Experience</th>
                  <th className="py-3 px-4">Proficiency</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {skills.map((skill) => (
                  <tr key={skill.id} className="hover:bg-surface-elevated/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-text-base">{skill.name}</div>
                      {skill.icon && <div className="text-[11px] text-text-muted font-mono">{skill.icon}</div>}
                    </td>
                    <td className="py-3.5 px-4 text-text-muted">
                      {skill.category?.name || 'General'}
                    </td>
                    <td className="py-3.5 px-4 text-text-muted">
                      {skill.yearsExperience ? `${skill.yearsExperience} yrs` : '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-20 rounded-full bg-surface-elevated overflow-hidden border border-border/60">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{ width: `${skill.proficiency || 80}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-mono text-text-muted">{skill.proficiency || 80}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={skill.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(skill)}
                          className="rounded-lg p-1.5 text-text-muted hover:bg-surface-elevated hover:text-text-base"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingId(skill.id)}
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
                {editingItem ? 'Edit Skill' : 'Add New Skill'}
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
                <label className="block font-semibold text-text-base mb-1.5">Skill Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. React.js, PostgreSQL, Node.js"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Category</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  >
                    <option value="">General</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Years Experience</label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={formData.yearsExperience}
                    onChange={(e) => setFormData({ ...formData, yearsExperience: Number(e.target.value) })}
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-text-base mb-1.5">
                  Proficiency: {formData.proficiency}%
                </label>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={formData.proficiency}
                  onChange={(e) => setFormData({ ...formData, proficiency: Number(e.target.value) })}
                  className="w-full accent-primary"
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
                  <span>{editingItem ? 'Save Changes' : 'Create Skill'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        title="Delete Skill"
        message="Are you sure you want to remove this skill from your portfolio?"
        confirmLabel="Delete Skill"
        isDestructive
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};

