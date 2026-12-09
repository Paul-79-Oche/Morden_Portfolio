import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { MediaAsset, MediaFolder } from '@portfolio/types';
import { ConfirmDialog } from '../components/content/ConfirmDialog';
import {
  UploadCloud,
  FolderPlus,
  Folder,
  Layers,
  Search,
  Image as ImageIcon,
  Video as VideoIcon,
  FileText,
  Copy,
  Check,
  Trash2,
  Save,
  Loader2,
  ExternalLink,
  X,
  AlertCircle,
  HardDrive,
} from 'lucide-react';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export const MediaLibraryPage: React.FC = () => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [resourceType, setResourceType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAsset, setSelectedAsset] = useState<MediaAsset | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Folder creation modal state
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Delete confirmations
  const [deletingAssetId, setDeletingAssetId] = useState<string | null>(null);
  const [deletingFolderId, setDeletingFolderId] = useState<string | null>(null);

  // Asset edit form state (inside inspector panel)
  const [editForm, setEditForm] = useState({
    displayName: '',
    altText: '',
    caption: '',
    description: '',
    folderId: '',
  });

  // Fetch Folders
  const { data: folders = [] } = useQuery<MediaFolder[]>({
    queryKey: ['media-folders'],
    queryFn: async () => {
      const res = await fetch('/api/v1/media/folders', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to load folders');
      const json = await res.json();
      return json.data || [];
    },
  });

  // Fetch Assets
  const { data: assetsResponse, isLoading } = useQuery({
    queryKey: ['media-assets', { selectedFolderId, resourceType, searchQuery }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedFolderId) params.set('folderId', selectedFolderId);
      if (resourceType !== 'all') params.set('resourceType', resourceType);
      if (searchQuery) params.set('search', searchQuery);
      params.set('perPage', '80');

      const res = await fetch(`/api/v1/media/assets?${params.toString()}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to load media assets');
      const json = await res.json();
      return json.data || { items: [], meta: { total: 0 } };
    },
  });

  // Upload Mutation
  const uploadMutation = useMutation({
    mutationFn: async (files: FileList) => {
      setUploadError(null);
      const formData = new FormData();
      if (selectedFolderId) formData.append('folderId', selectedFolderId);
      for (let i = 0; i < files.length; i++) {
        formData.append('files', files[i]!);
      }

      const res = await fetch('/api/v1/media/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error?.message || 'Failed to upload files to Cloudinary');
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['media-assets'] });
      if (data?.data?.[0]) {
        handleSelectAsset(data.data[0]);
      }
    },
    onError: (err: Error) => {
      setUploadError(err.message);
    },
  });

  // Create Folder Mutation
  const createFolderMutation = useMutation({
    mutationFn: async (name: string) => {
      const res = await fetch('/api/v1/media/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || 'Failed to create folder');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media-folders'] });
      setIsFolderModalOpen(false);
      setNewFolderName('');
    },
  });

  // Delete Folder Mutation
  const deleteFolderMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/v1/media/folders/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || 'Failed to delete folder');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media-folders'] });
      if (selectedFolderId === deletingFolderId) {
        setSelectedFolderId(null);
      }
      setDeletingFolderId(null);
    },
  });

  // Update Asset Mutation
  const updateAssetMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      const res = await fetch(`/api/v1/media/assets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || 'Failed to update asset metadata');
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['media-assets'] });
      if (data?.data) {
        setSelectedAsset(data.data);
      }
    },
  });

  // Delete Asset Mutation
  const deleteAssetMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/v1/media/assets/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || 'Failed to delete asset');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media-assets'] });
      setSelectedAsset(null);
      setDeletingAssetId(null);
    },
  });

  const assets: MediaAsset[] = assetsResponse?.items || [];

  const handleSelectAsset = (asset: MediaAsset) => {
    setSelectedAsset(asset);
    setEditForm({
      displayName: asset.displayName || asset.originalFilename,
      altText: asset.altText || '',
      caption: asset.caption || '',
      description: asset.description || '',
      folderId: asset.folderId || '',
    });
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      uploadMutation.mutate(e.dataTransfer.files);
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col -m-6 overflow-hidden bg-background">
      {/* Top action header */}
      <div className="flex shrink-0 items-center justify-between border-b border-border bg-surface px-6 py-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-base">Media Library</h1>
          <p className="text-xs text-text-muted mt-0.5">
            Cloudinary-backed asset manager with responsive previews, alt text, and folders
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsFolderModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-text-base shadow-xs hover:bg-surface-elevated transition-colors"
          >
            <FolderPlus className="h-4 w-4 text-text-muted" />
            <span>New Folder</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                uploadMutation.mutate(e.target.files);
              }
            }}
            multiple
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadMutation.isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            {uploadMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UploadCloud className="h-4 w-4" />
            )}
            <span>Upload Media</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="flex items-center justify-between bg-error/10 px-6 py-2.5 text-xs text-error border-b border-error/20">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
          <button type="button" onClick={() => setUploadError(null)} className="p-1 hover:text-error">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main split workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Folder Nav Sidebar */}
        <aside className="w-60 shrink-0 border-r border-border bg-surface p-4 overflow-y-auto">
          <div className="flex items-center justify-between pb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Folders
            </span>
          </div>

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setSelectedFolderId(null)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                selectedFolderId === null
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-text-muted hover:bg-surface-elevated hover:text-text-base'
              }`}
            >
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4" />
                <span>All Assets</span>
              </div>
            </button>

            {folders.map((f) => {
              const isSelected = selectedFolderId === f.id;
              return (
                <div key={f.id} className="group flex items-center justify-between rounded-xl">
                  <button
                    type="button"
                    onClick={() => setSelectedFolderId(f.id)}
                    className={`flex flex-1 items-center gap-2 truncate px-3 py-2 text-xs font-medium transition-colors rounded-l-xl ${
                      isSelected
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-text-muted hover:bg-surface-elevated hover:text-text-base'
                    }`}
                  >
                    <Folder className="h-4 w-4 shrink-0" />
                    <span className="truncate">{f.name}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeletingFolderId(f.id)}
                    className="p-2 text-text-muted opacity-0 group-hover:opacity-100 hover:text-error hover:bg-surface-elevated rounded-r-xl transition-all"
                    title="Delete empty folder"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Center Grid Workspace */}
        <main
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleFileDrop}
          className="flex-1 flex flex-col overflow-hidden bg-background/50"
        >
          {/* Sub-toolbar: Search + Type filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-6 py-3">
            <div className="relative min-w-[260px] max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted" />
              <input
                type="text"
                placeholder="Search assets by title or filename..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface-elevated/40 pl-8 pr-3 py-1.5 text-xs text-text-base placeholder:text-text-muted focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-border bg-surface-elevated/60 p-1">
              {['all', 'image', 'video', 'raw'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setResourceType(type)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                    resourceType === type
                      ? 'bg-primary text-white shadow-xs'
                      : 'text-text-muted hover:text-text-base'
                  }`}
                >
                  {type === 'raw' ? 'Documents' : type === 'image' ? 'Images' : type === 'video' ? 'Videos' : 'All'}
                </button>
              ))}
            </div>
          </div>

          {/* Grid Area */}
          <div className="flex-1 overflow-y-auto p-6">
            {isLoading ? (
              <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : assets.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border py-20 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-elevated text-text-muted mb-3">
                  <HardDrive className="h-7 w-7" />
                </div>
                <p className="font-semibold text-text-base">No media assets in this view</p>
                <p className="mt-1 text-xs text-text-muted max-w-sm">
                  Drag and drop files directly onto this area or click "Upload Media" above.
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-text-base hover:bg-surface-elevated transition-colors"
                >
                  <UploadCloud className="h-4 w-4" />
                  <span>Select Files to Upload</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {assets.map((asset) => {
                  const isSelected = selectedAsset?.id === asset.id;
                  return (
                    <div
                      key={asset.id}
                      onClick={() => handleSelectAsset(asset)}
                      className={`group relative flex flex-col rounded-2xl border bg-surface overflow-hidden cursor-pointer transition-all ${
                        isSelected
                          ? 'border-primary ring-2 ring-primary/30 shadow-md'
                          : 'border-border hover:border-border-strong hover:shadow-xs'
                      }`}
                    >
                      <div className="relative aspect-square w-full bg-surface-elevated flex items-center justify-center overflow-hidden">
                        {asset.resourceType === 'image' ? (
                          <img
                            src={asset.cloudinaryUrl}
                            alt={asset.altText || asset.displayName || ''}
                            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : asset.resourceType === 'video' ? (
                          <VideoIcon className="h-10 w-10 text-text-muted" />
                        ) : (
                          <FileText className="h-10 w-10 text-text-muted" />
                        )}

                        <span className="absolute bottom-2 right-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase text-white backdrop-blur-xs">
                          {asset.format}
                        </span>
                      </div>

                      <div className="p-3">
                        <p className="truncate text-xs font-semibold text-text-base" title={asset.displayName || asset.originalFilename}>
                          {asset.displayName || asset.originalFilename}
                        </p>
                        <p className="text-[10px] text-text-muted mt-0.5">
                          {formatBytes(asset.bytes)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>

        {/* Right Asset Detail Inspector */}
        {selectedAsset && (
          <aside className="w-80 shrink-0 border-l border-border bg-surface p-5 overflow-y-auto text-xs space-y-5 animate-in slide-in-from-right duration-150">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                Asset Details
              </span>
              <button
                type="button"
                onClick={() => setSelectedAsset(null)}
                className="rounded-lg p-1 text-text-muted hover:bg-surface-elevated hover:text-text-base transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Preview Box */}
            <div className="relative aspect-video w-full rounded-xl border border-border bg-surface-elevated flex items-center justify-center overflow-hidden">
              {selectedAsset.resourceType === 'image' ? (
                <img
                  src={selectedAsset.cloudinaryUrl}
                  alt={selectedAsset.altText || ''}
                  className="h-full w-full object-contain"
                />
              ) : selectedAsset.resourceType === 'video' ? (
                <VideoIcon className="h-10 w-10 text-text-muted" />
              ) : (
                <FileText className="h-10 w-10 text-text-muted" />
              )}

              <a
                href={selectedAsset.cloudinaryUrl}
                target="_blank"
                rel="noreferrer"
                className="absolute bottom-2 right-2 rounded-lg bg-surface/80 p-1.5 text-text-base shadow-xs backdrop-blur-xs hover:bg-surface"
                title="Open original file"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Quick Copy Link */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">
                Direct URL
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  readOnly
                  value={selectedAsset.cloudinaryUrl}
                  className="flex-1 rounded-xl border border-border bg-surface-elevated px-2.5 py-1.5 text-[11px] font-mono text-text-muted select-all focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleCopyUrl(selectedAsset.cloudinaryUrl)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-surface hover:bg-surface-elevated text-text-base transition-colors"
                  title="Copy URL"
                >
                  {copiedUrl ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Metadata edit form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateAssetMutation.mutate({
                  id: selectedAsset.id,
                  payload: {
                    displayName: editForm.displayName,
                    altText: editForm.altText,
                    caption: editForm.caption,
                    description: editForm.description,
                    folderId: editForm.folderId || null,
                  },
                });
              }}
              className="space-y-3 pt-2 border-t border-border"
            >
              <div>
                <label className="block font-semibold text-text-base mb-1">Display Name</label>
                <input
                  type="text"
                  value={editForm.displayName}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, displayName: e.target.value }))}
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-text-base mb-1">Alt Text (Accessibility)</label>
                <input
                  type="text"
                  placeholder="Describe image for screen readers"
                  value={editForm.altText}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, altText: e.target.value }))}
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-text-base mb-1">Caption</label>
                <input
                  type="text"
                  placeholder="Optional public caption"
                  value={editForm.caption}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, caption: e.target.value }))}
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-text-base mb-1">Folder</label>
                <select
                  value={editForm.folderId}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, folderId: e.target.value }))}
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                >
                  <option value="">(No folder — Root)</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={updateAssetMutation.isPending}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 font-semibold text-white shadow-xs hover:bg-primary-dark transition-colors disabled:opacity-50"
                >
                  {updateAssetMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  <span>Save Details</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeletingAssetId(selectedAsset.id)}
                  className="rounded-xl border border-error/20 p-2 text-error hover:bg-error/10 transition-colors"
                  title="Delete Asset"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* Readonly info */}
            <div className="space-y-1.5 pt-3 border-t border-border text-[11px] text-text-muted">
              <div className="flex justify-between">
                <span>File size:</span>
                <span className="font-semibold text-text-base">{formatBytes(selectedAsset.bytes)}</span>
              </div>
              {selectedAsset.width && selectedAsset.height && (
                <div className="flex justify-between">
                  <span>Dimensions:</span>
                  <span className="font-semibold text-text-base">{selectedAsset.width} × {selectedAsset.height} px</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Format:</span>
                <span className="font-mono uppercase font-semibold text-text-base">{selectedAsset.format}</span>
              </div>
              <div className="flex justify-between">
                <span>Public ID:</span>
                <span className="font-mono truncate max-w-[140px] text-text-base" title={selectedAsset.cloudinaryPublicId}>
                  {selectedAsset.cloudinaryPublicId}
                </span>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* New Folder Modal */}
      {isFolderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-xl">
            <h3 className="text-base font-bold text-text-base">Create New Folder</h3>
            <p className="text-xs text-text-muted mt-1">Organize your portfolio assets into folders</p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newFolderName.trim()) {
                  createFolderMutation.mutate(newFolderName.trim());
                }
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-text-base mb-1">Folder Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Project Mockups, Badges"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  autoFocus
                  required
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-text-base focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFolderModalOpen(false)}
                  className="rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text-base hover:bg-surface-elevated"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createFolderMutation.isPending || !newFolderName.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-1.5 text-xs font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
                >
                  {createFolderMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Create</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Asset Confirm Dialog */}
      <ConfirmDialog
        isOpen={!!deletingAssetId}
        title="Delete Media Asset"
        message="Are you sure you want to delete this asset? It will be removed from Cloudinary and the database immediately."
        confirmLabel="Delete Asset"
        isDestructive
        isLoading={deleteAssetMutation.isPending}
        onConfirm={() => {
          if (deletingAssetId) deleteAssetMutation.mutate(deletingAssetId);
        }}
        onCancel={() => setDeletingAssetId(null)}
      />

      {/* Delete Folder Confirm Dialog */}
      <ConfirmDialog
        isOpen={!!deletingFolderId}
        title="Delete Folder"
        message="Are you sure you want to delete this folder? The folder must be empty."
        confirmLabel="Delete Folder"
        isDestructive
        isLoading={deleteFolderMutation.isPending}
        onConfirm={() => {
          if (deletingFolderId) deleteFolderMutation.mutate(deletingFolderId);
        }}
        onCancel={() => setDeletingFolderId(null)}
      />
    </div>
  );
};

export default MediaLibraryPage;

