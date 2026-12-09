import React, { useState } from 'react';
import { useContentList, useContentMutations } from '../hooks/useContent';
import type { Certification } from '@portfolio/types';
import { ConfirmDialog } from '../components/content/ConfirmDialog';
import { Award, Plus, Edit2, Trash2, Loader2, X, ExternalLink, Calendar } from 'lucide-react';

export const CertificationsPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Certification | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: certs = [], isLoading } = useContentList<Certification>('certifications');
  const { create, update, remove, isCreating, isUpdating, isDeleting } = useContentMutations<
    Certification,
    Partial<Certification>,
    Partial<Certification>
  >('certifications');

  const [formData, setFormData] = useState({
    name: '',
    issuingOrganization: '',
    issueDate: '',
    expirationDate: '',
    credentialId: '',
    credentialUrl: '',
    certificateImage: '',
    displayOrder: 0,
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      issuingOrganization: '',
      issueDate: '',
      expirationDate: '',
      credentialId: '',
      credentialUrl: '',
      certificateImage: '',
      displayOrder: certs.length,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (cert: Certification) => {
    setEditingItem(cert);
    setFormData({
      name: cert.name,
      issuingOrganization: cert.issuingOrganization,
      issueDate: cert.issueDate,
      expirationDate: cert.expirationDate || '',
      credentialId: cert.credentialId || '',
      credentialUrl: cert.credentialUrl || '',
      certificateImage: cert.certificateImage || '',
      displayOrder: cert.displayOrder,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      expirationDate: formData.expirationDate || null,
      credentialId: formData.credentialId || null,
      credentialUrl: formData.credentialUrl || null,
      certificateImage: formData.certificateImage || null,
    };

    try {
      if (editingItem) {
        await update({ id: editingItem.id, payload });
      } else {
        await create(payload);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving certification:', err);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await remove(deletingId);
      setDeletingId(null);
    } catch (err) {
      console.error('Error deleting certification:', err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-base">Licenses & Certifications</h1>
          <p className="mt-1 text-xs text-text-muted">
            Manage your verified industry credentials, issuing organizations, and certificates.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-primary-dark transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>New Certification</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : certs.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-elevated text-text-muted">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-text-base">No certifications added</h3>
            <p className="mt-1 text-xs text-text-muted">Add technical credentials and verified certifications.</p>
            <button
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Certification</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-elevated text-text-muted uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Credential Name</th>
                  <th className="py-3 px-4">Issuer</th>
                  <th className="py-3 px-4">Issued</th>
                  <th className="py-3 px-4">Verification</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {certs.map((cert) => (
                  <tr key={cert.id} className="hover:bg-surface-elevated/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-text-base">{cert.name}</div>
                      {cert.credentialId && (
                        <div className="text-[11px] font-mono text-text-muted">ID: {cert.credentialId}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-text-muted">{cert.issuingOrganization}</td>
                    <td className="py-3.5 px-4 text-text-muted whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-text-muted/60" />
                        <span>{cert.issueDate}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {cert.credentialUrl ? (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
                        >
                          <span>Verify</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-text-muted">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(cert)}
                          className="rounded-lg p-1.5 text-text-muted hover:bg-surface-elevated hover:text-text-base"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingId(cert.id)}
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
                {editingItem ? 'Edit Certification' : 'Add New Certification'}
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
                  <label className="block font-semibold text-text-base mb-1.5">Certification Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. AWS Certified Solutions Architect"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Issuing Organization *</label>
                  <input
                    type="text"
                    required
                    value={formData.issuingOrganization}
                    onChange={(e) => setFormData({ ...formData, issuingOrganization: e.target.value })}
                    placeholder="e.g. Amazon Web Services"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Issue Date *</label>
                  <input
                    type="text"
                    required
                    value={formData.issueDate}
                    onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                    placeholder="e.g. Mar 2023"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Expiration Date</label>
                  <input
                    type="text"
                    value={formData.expirationDate}
                    onChange={(e) => setFormData({ ...formData, expirationDate: e.target.value })}
                    placeholder="e.g. Mar 2026 (or empty)"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Credential ID</label>
                  <input
                    type="text"
                    value={formData.credentialId}
                    onChange={(e) => setFormData({ ...formData, credentialId: e.target.value })}
                    placeholder="e.g. ABC123XYZ"
                    className="w-full font-mono rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-text-base mb-1.5">Credential URL</label>
                  <input
                    type="url"
                    value={formData.credentialUrl}
                    onChange={(e) => setFormData({ ...formData, credentialUrl: e.target.value })}
                    placeholder="https://credly.com/..."
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                  />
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
                  <span>{editingItem ? 'Save Changes' : 'Create Certification'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        title="Delete Certification"
        message="Are you sure you want to delete this certification?"
        confirmLabel="Delete Certification"
        isDestructive
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};

