import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ConfirmDialog } from '../content/ConfirmDialog';
import {
  X,
  History,
  RotateCcw,
  Clock,
  User,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronRight,
  FileCode,
} from 'lucide-react';

interface RevisionSummary {
  id: string;
  entityType: string;
  entityId: string;
  versionNumber: number;
  title?: string | null;
  changeSummary?: string | null;
  createdAt: string;
  authorId: string;
  authorName?: string | null;
  authorEmail?: string | null;
}

interface RevisionDetail extends RevisionSummary {
  snapshot: Record<string, any>;
}

interface RevisionHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: 'page' | 'project' | string;
  entityId: string;
  onRestoreSuccess?: () => void;
}

export const RevisionHistoryDrawer: React.FC<RevisionHistoryDrawerProps> = ({
  isOpen,
  onClose,
  entityType,
  entityId,
  onRestoreSuccess,
}) => {
  const queryClient = useQueryClient();
  const [selectedRevisionId, setSelectedRevisionId] = useState<string | null>(null);
  const [confirmRestoreId, setConfirmRestoreId] = useState<string | null>(null);

  // Fetch revisions list
  const { data: revisions = [], isLoading } = useQuery<RevisionSummary[]>({
    queryKey: ['revisions', entityType, entityId],
    queryFn: async () => {
      const res = await fetch(`/api/v1/revisions/${entityType}/${entityId}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to load revision history');
      const json = await res.json();
      return json.data || [];
    },
    enabled: isOpen,
  });

  // Fetch single revision detail for snapshot inspection
  const { data: activeDetail, isLoading: isLoadingDetail } = useQuery<RevisionDetail>({
    queryKey: ['revision-detail', selectedRevisionId],
    queryFn: async () => {
      const res = await fetch(`/api/v1/revisions/detail/${selectedRevisionId}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to load revision snapshot');
      const json = await res.json();
      return json.data;
    },
    enabled: !!selectedRevisionId,
  });

  // Restore mutation
  const restoreMutation = useMutation({
    mutationFn: async (revisionId: string) => {
      const res = await fetch(`/api/v1/revisions/${revisionId}/restore`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || 'Failed to restore revision');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['revisions', entityType, entityId] });
      queryClient.invalidateQueries({ queryKey: ['page', entityId] });
      queryClient.invalidateQueries({ queryKey: ['pages'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setConfirmRestoreId(null);
      if (onRestoreSuccess) onRestoreSuccess();
      onClose();
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="flex h-full w-full max-w-2xl flex-col bg-surface shadow-2xl border-l border-border animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <History className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-text-base">Revision History</h2>
              <p className="text-[11px] text-text-muted">
                Inspect past snapshots or restore previous versions safely
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted hover:bg-surface-elevated hover:text-text-base transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content split */}
        <div className="flex flex-1 overflow-hidden">
          {/* Revisions list */}
          <div className="w-1/2 border-r border-border overflow-y-auto p-4 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted block px-1 pb-1">
              {revisions.length} Snapshots Saved
            </span>

            {isLoading ? (
              <div className="flex h-40 items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : revisions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-text-muted">
                <Clock className="h-8 w-8 mx-auto mb-2 text-text-muted/60" />
                <p className="font-semibold text-text-base">No revisions yet</p>
                <p className="mt-1 text-[11px]">
                  Saving or publishing will automatically record immutable revisions here.
                </p>
              </div>
            ) : (
              revisions.map((rev, idx) => {
                const isSelected = selectedRevisionId === rev.id;
                const isLatest = idx === 0;

                return (
                  <div
                    key={rev.id}
                    onClick={() => setSelectedRevisionId(rev.id)}
                    className={`group relative rounded-xl border p-3 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-primary ring-2 ring-primary/20 bg-primary/5 shadow-xs'
                        : 'border-border bg-surface hover:border-border-strong hover:bg-surface-elevated/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-text-base">
                          v{rev.versionNumber}
                        </span>
                        {isLatest && (
                          <span className="rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
                            Current
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-text-muted">
                        {new Date(rev.createdAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-text-base truncate">
                      {rev.title || `Snapshot v${rev.versionNumber}`}
                    </p>

                    {rev.changeSummary && (
                      <p className="text-[11px] text-text-muted truncate mt-0.5">
                        {rev.changeSummary}
                      </p>
                    )}

                    <div className="flex items-center gap-1.5 mt-2 text-[10px] text-text-muted">
                      <User className="h-3 w-3" />
                      <span>{rev.authorName || 'Admin'}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Revision detail / snapshot inspection */}
          <div className="w-1/2 flex flex-col overflow-hidden bg-surface-elevated/20 p-5">
            {selectedRevisionId ? (
              isLoadingDetail ? (
                <div className="flex h-full items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : activeDetail ? (
                <div className="flex flex-1 flex-col overflow-hidden space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                        Version {activeDetail.versionNumber}
                      </span>
                      <h3 className="font-bold text-sm text-text-base">
                        {activeDetail.title || `Snapshot`}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setConfirmRestoreId(activeDetail.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-primary-dark transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Restore</span>
                    </button>
                  </div>

                  <div className="text-xs space-y-2 text-text-muted">
                    <p>
                      <strong className="text-text-base">Created:</strong>{' '}
                      {new Date(activeDetail.createdAt).toLocaleString()}
                    </p>
                    <p>
                      <strong className="text-text-base">Author:</strong>{' '}
                      {activeDetail.authorName || 'Administrator'}
                    </p>
                    {activeDetail.snapshot.status && (
                      <p>
                        <strong className="text-text-base">Status:</strong>{' '}
                        <span className="capitalize">{activeDetail.snapshot.status}</span>
                      </p>
                    )}
                    {Array.isArray(activeDetail.snapshot.blocks) && (
                      <p>
                        <strong className="text-text-base">Canvas Blocks:</strong>{' '}
                        {activeDetail.snapshot.blocks.length} blocks
                      </p>
                    )}
                  </div>

                  {/* JSON snapshot preview */}
                  <div className="flex-1 flex flex-col overflow-hidden border border-border rounded-xl bg-surface">
                    <div className="flex items-center gap-2 border-b border-border px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-text-muted bg-surface-elevated/50">
                      <FileCode className="h-3.5 w-3.5" />
                      <span>Snapshot Data Preview</span>
                    </div>
                    <pre className="flex-1 overflow-auto p-3 text-[11px] font-mono text-text-base whitespace-pre-wrap select-all">
                      {JSON.stringify(activeDetail.snapshot, null, 2)}
                    </pre>
                  </div>
                </div>
              ) : null
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center p-6 text-text-muted">
                <ChevronRight className="h-8 w-8 mb-2 text-text-muted/50" />
                <p className="text-xs font-semibold text-text-base">Select a revision</p>
                <p className="text-[11px] mt-1">
                  Click any snapshot on the left to preview its content or restore it.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Restore Confirmation Dialog */}
        <ConfirmDialog
          isOpen={!!confirmRestoreId}
          title="Restore Previous Revision?"
          message="Restoring this revision will overwrite the current content with the saved snapshot. A new revision will automatically be created to preserve your history."
          confirmLabel="Restore Version"
          isLoading={restoreMutation.isPending}
          onConfirm={() => {
            if (confirmRestoreId) restoreMutation.mutate(confirmRestoreId);
          }}
          onCancel={() => setConfirmRestoreId(null)}
        />
      </div>
    </div>
  );
};

