import React, { useState } from 'react';
import { useContentList, useContentMutations } from '../hooks/useContent';
import type { Project, ProjectCategory } from '@portfolio/types';
import { StatusBadge } from '../components/content/StatusBadge';
import { ConfirmDialog } from '../components/content/ConfirmDialog';
import {
  Briefcase,
  Plus,
  Search,
  ExternalLink,
  Edit2,
  Trash2,
  Loader2,
  X,
  Github,
} from 'lucide-react';

export const ProjectsPage: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Project | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Queries & Mutations
  const { data: projects = [], isLoading } = useContentList<Project>('projects', {
    status: statusFilter !== 'all' ? statusFilter : undefined,
  });
  const { data: categories = [] } = useContentList<ProjectCategory>('projects/categories');
  const { create, update, remove, isCreating, isUpdating, isDeleting } = useContentMutations<
    Project,
    Partial<Project>,
    Partial<Project>
  >('projects');

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    shortDescription: '',
    longDescription: '',
    categoryId: '',
    featuredImage: '',
    liveUrl: '',
    repoUrl: '',
    role: '',
    client: '',
    technologies: '',
    status: 'draft' as Project['status'],
    displayOrder: 0,
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      slug: '',
      shortDescription: '',
      longDescription: '',
      categoryId: categories[0]?.id || '',
      featuredImage: '',
      liveUrl: '',
      repoUrl: '',
      role: '',
      client: '',
      technologies: '',
      status: 'draft',
      displayOrder: 0,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setEditingItem(project);
    setFormData({
      title: project.title,
      slug: project.slug,
      shortDescription: project.shortDescription,
      longDescription: project.longDescription || '',
      categoryId: project.categoryId || '',
      featuredImage: project.featuredImage || '',
      liveUrl: project.liveUrl || '',
      repoUrl: project.repoUrl || '',
      role: project.role || '',
      client: project.client || '',
      technologies: (project.technologies || []).join(', '),
      status: project.status,
      displayOrder: project.displayOrder || 0,
    });
    setIsModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setFormData((prev) => ({
      ...prev,
      title: val,
      slug: !editingItem ? val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : prev.slug,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      categoryId: formData.categoryId || null,
      featuredImage: formData.featuredImage || null,
      liveUrl: formData.liveUrl || null,
      repoUrl: formData.repoUrl || null,
      role: formData.role || null,
      client: formData.client || null,
      longDescription: formData.longDescription || null,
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
      console.error('Error saving project:', err);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await remove(deletingId);
      setDeletingId(null);
    } catch (err) {
      console.error('Error deleting project:', err);
    }
  };

  // Filtered by Search
  const filteredProjects = projects.filter((p) =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.shortDescription.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-base">Portfolio Projects</h1>
          <p className="mt-1 text-xs text-text-muted">
            Manage showcase projects, case studies, technologies, and live URLs.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-primary-dark transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Status Tabs */}
        <div className="inline-flex items-center rounded-xl bg-surface-elevated p-1 border border-border/80 text-xs font-medium">
          {['all', 'published', 'draft', 'archived'].map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3 py-1.5 capitalize transition-all ${
                statusFilter === tab
                  ? 'bg-surface text-text-base font-semibold shadow-xs'
                  : 'text-text-muted hover:text-text-base'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border bg-surface py-2 pl-9 pr-4 text-xs text-text-base placeholder:text-text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-elevated text-text-muted">
              <Briefcase className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-text-base">No projects found</h3>
            <p className="mt-1 text-xs text-text-muted">Get started by adding your first portfolio project.</p>
            <button
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Project</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-elevated text-text-muted uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Links</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-surface-elevated/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-text-base">{project.title}</div>
                      <div className="text-[11px] font-mono text-text-muted truncate max-w-xs">{project.slug}</div>
                    </td>
                    <td className="py-3.5 px-4 text-text-muted">
                      {project.category?.name || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={project.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2 text-text-muted">
                        {project.liveUrl && (
                          <a href={project.liveUrl} target="_blank" rel="noreferrer" className="hover:text-primary" title="Live Preview">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {project.repoUrl && (
                          <a href={project.repoUrl} target="_blank" rel="noreferrer" className="hover:text-text-base" title="GitHub Repo">
                            <Github className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {!project.liveUrl && !project.repoUrl && <span>—</span>}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(project)}
                          className="rounded-lg p-1.5 text-text-muted hover:bg-surface-elevated hover:text-text-base transition-colors"
                          title="Edit Project"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingId(project.id)}
                          className="rounded-lg p-1.5 text-text-muted hover:bg-error/10 hover:text-error transition-colors"
                          title="Delete Project"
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

      {/* Add / Edit Drawer / Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-border/80 pb-4 mb-5">
              <h2 className="text-base font-bold text-text-base">
                {editingItem ? 'Edit Project' : 'Create New Project'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-text-muted hover:bg-surface-elevated hover:text-text-base"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Project Title"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Slug *</label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="project-slug"
                    className="w-full font-mono rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-text-base mb-1.5">Short Description *</label>
                <input
                  type="text"
                  required
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                  placeholder="A concise summary of the project"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Category</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="">No Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Live URL</label>
                  <input
                    type="url"
                    value={formData.liveUrl}
                    onChange={(e) => setFormData({ ...formData, liveUrl: e.target.value })}
                    placeholder="https://example.com"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Repository URL</label>
                  <input
                    type="url"
                    value={formData.repoUrl}
                    onChange={(e) => setFormData({ ...formData, repoUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-text-base mb-1.5">Technologies (comma separated)</label>
                <input
                  type="text"
                  value={formData.technologies}
                  onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                  placeholder="React, TypeScript, Tailwind, PostgreSQL, Fastify"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block font-semibold text-text-base mb-1.5">Long Description / Case Study</label>
                <textarea
                  rows={4}
                  value={formData.longDescription}
                  onChange={(e) => setFormData({ ...formData, longDescription: e.target.value })}
                  placeholder="Detailed case study explanation..."
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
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
                  <span>{editingItem ? 'Save Changes' : 'Create Project'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        title="Delete Project"
        message="Are you sure you want to delete this project? This action cannot be undone."
        confirmLabel="Delete Project"
        isDestructive
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};

