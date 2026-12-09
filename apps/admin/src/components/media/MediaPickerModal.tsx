import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { MediaAsset, MediaFolder, MediaResourceType } from '@portfolio/types';
import {
  X,
  Search,
  UploadCloud,
  Image as ImageIcon,
  Video as VideoIcon,
  FileText,
  Check,
  Loader2,
  Folder,
  Layers,
  AlertCircle,
} from 'lucide-react';

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
  accept?: MediaResourceType[];
  title?: string;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  onClose,
  onSelect,
  accept = ['image', 'video', 'raw'],
  title = 'Select Media Asset',
}) => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [resourceType, setResourceType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAsset, setSelectedAsset] = useState<MediaAsset | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Fetch Folders
  const { data: folders = [] } = useQuery<MediaFolder[]>({
    queryKey: ['media-folders'],
    queryFn: async () => {
      const res = await fetch('/api/v1/media/folders', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to load folders');
      const json = await res.json();
      return json.data || [];
    },
    enabled: open,
  });

  // Fetch Assets
  const { data: assetsResponse, isLoading } = useQuery({
    queryKey: ['media-assets', { selectedFolderId, resourceType, searchQuery }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedFolderId) params.set('folderId', selectedFolderId);
      if (resourceType !== 'all') params.set('resourceType', resourceType);
      if (searchQuery) params.set('search', searchQuery);
      params.set('perPage', '60');

      const res = await fetch(`/api/v1/media/assets?${params.toString()}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to load media assets');
      const json = await res.json();
      return json.data || { items: [], meta: { total: 0 } };
    },
    enabled: open,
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
        throw new Error(errJson.error?.message || 'Failed to upload files');
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['media-assets'] });
      if (data?.data?.[0]) {
        setSelectedAsset(data.data[0]);
      }
    },
    onError: (err: Error) => {
      setUploadError(err.message);
    },
  });

  if (!open) return null;

  const assets: MediaAsset[] = assetsResponse?.items || [];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadMutation.mutate(e.target.files);
    }
  };

  const handleConfirmSelect = () => {
    if (selectedAsset) {
      onSelect(selectedAsset);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6 animate-in fade-in duration-150">
      <div className="flex h-[85vh] w-full max-w-5xl flex-col rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-text-base">{title}</h2>
            <p className="text-xs text-text-muted mt-0.5">
              Select an asset from your library or upload a new file
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted hover:bg-surface-elevated hover:text-text-base transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-elevated/40 px-6 py-3 text-xs">
          {/* Search */}
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted" />
            <input
              type="text"
              placeholder="Search filename or alt text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface pl-8 pr-3 py-1.5 text-xs text-text-base placeholder:text-text-muted focus:border-primary focus:outline-none"
            />
          </div>

          {/* Type filter */}
          <div className="flex items-center gap-1 rounded-xl border border-border bg-surface p-1">
            {['all', 'image', 'video', 'raw'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setResourceType(type)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors capitalize ${
                  resourceType === type
                    ? 'bg-primary text-white'
                    : 'text-text-muted hover:text-text-base'
                }`}
              >
                {type === 'raw' ? 'Docs' : type}
              </button>
            ))}
          </div>

          {/* Upload Button */}
          <div className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-primary-dark transition-colors disabled:opacity-50"
            >
              {uploadMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UploadCloud className="h-3.5 w-3.5" />
              )}
              <span>Upload Files</span>
            </button>
          </div>
        </div>

        {uploadError && (
          <div className="flex items-center gap-2 bg-error/10 px-6 py-2 text-xs text-error border-b border-error/20">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Folder Nav */}
          <aside className="w-48 shrink-0 border-r border-border bg-surface-elevated/20 p-3 overflow-y-auto">
            <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-wider text-text-muted">
              Folders
            </p>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setSelectedFolderId(null)}
                className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedFolderId === null
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-text-muted hover:bg-surface-elevated hover:text-text-base'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>All Assets</span>
              </button>

              {folders.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFolderId(f.id)}
                  className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors truncate ${
                    selectedFolderId === f.id
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-text-muted hover:bg-surface-elevated hover:text-text-base'
                  }`}
                >
                  <Folder className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{f.name}</span>
                </button>
              ))}
            </div>
          </aside>

          {/* Center Assets Grid */}
          <main className="flex-1 overflow-y-auto p-4 bg-background/50">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : assets.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center p-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-elevated text-text-muted mb-3">
                  <ImageIcon className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold text-text-base">No media assets found</p>
                <p className="text-xs text-text-muted mt-1 max-w-sm">
                  Upload files using the button above or change your filter criteria.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {assets.map((asset) => {
                  const isSelected = selectedAsset?.id === asset.id;
                  return (
                    <div
                      key={asset.id}
                      onClick={() => setSelectedAsset(asset)}
                      className={`group relative flex flex-col rounded-xl border bg-surface overflow-hidden cursor-pointer transition-all ${
                        isSelected
                          ? 'border-primary ring-2 ring-primary/30 shadow-md'
                          : 'border-border hover:border-border-strong hover:shadow-xs'
                      }`}
                    >
                      {/* Thumbnail container */}
                      <div className="relative aspect-square w-full bg-surface-elevated flex items-center justify-center overflow-hidden">
                        {asset.resourceType === 'image' ? (
                          <img
                            src={asset.cloudinaryUrl}
                            alt={asset.altText || asset.displayName || asset.originalFilename}
                            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : asset.resourceType === 'video' ? (
                          <VideoIcon className="h-8 w-8 text-text-muted" />
                        ) : (
                          <FileText className="h-8 w-8 text-text-muted" />
                        )}

                        {isSelected && (
                          <div className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white shadow-xs">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </div>
                        )}
                      </div>

                      {/* Info label */}
                      <div className="p-2 text-[11px]">
                        <p className="truncate font-medium text-text-base" title={asset.displayName || asset.originalFilename}>
                          {asset.displayName || asset.originalFilename}
                        </p>
                        <p className="text-[10px] text-text-muted uppercase mt-0.5">
                          {asset.format} • {formatBytes(asset.bytes)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>

          {/* Right Preview Drawer (if asset selected) */}
          {selectedAsset && (
            <aside className="w-64 shrink-0 border-l border-border bg-surface p-4 overflow-y-auto text-xs space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                Selected Asset
              </p>

              {/* Preview */}
              <div className="aspect-square w-full rounded-xl border border-border bg-surface-elevated flex items-center justify-center overflow-hidden">
                {selectedAsset.resourceType === 'image' ? (
                  <img
                    src={selectedAsset.cloudinaryUrl}
                    alt={selectedAsset.altText || ''}
                    className="h-full w-full object-contain"
                  />
                ) : selectedAsset.resourceType === 'video' ? (
                  <VideoIcon className="h-12 w-12 text-text-muted" />
                ) : (
                  <FileText className="h-12 w-12 text-text-muted" />
                )}
              </div>

              {/* Details */}
              <div className="space-y-2">
                <div>
                  <span className="text-[10px] text-text-muted uppercase block">Filename</span>
                  <p className="font-semibold text-text-base truncate" title={selectedAsset.originalFilename}>
                    {selectedAsset.originalFilename}
                  </p>
                </div>
                {selectedAsset.width && selectedAsset.height && (
                  <div>
                    <span className="text-[10px] text-text-muted uppercase block">Dimensions</span>
                    <p className="font-semibold text-text-base">
                      {selectedAsset.width} × {selectedAsset.height} px
                    </p>
                  </div>
                )}
                <div>
                  <span className="text-[10px] text-text-muted uppercase block">File Size</span>
                  <p className="font-semibold text-text-base">
                    {formatBytes(selectedAsset.bytes)}
                  </p>
                </div>
                {selectedAsset.altText && (
                  <div>
                    <span className="text-[10px] text-text-muted uppercase block">Alt Text</span>
                    <p className="text-text-base italic">"{selectedAsset.altText}"</p>
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border px-6 py-3 bg-surface">
          <div className="text-xs text-text-muted">
            {selectedAsset ? (
              <span>1 asset selected</span>
            ) : (
              <span>Click an asset to select it</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-text-base hover:bg-surface-elevated transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedAsset}
              onClick={handleConfirmSelect}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary-dark transition-colors disabled:opacity-40"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Use Selected Asset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

