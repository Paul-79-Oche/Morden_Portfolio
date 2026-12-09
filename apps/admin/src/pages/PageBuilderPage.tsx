import React, { useState, useCallback, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import type { PageBlock, BlockType } from '@portfolio/types';
import { BlockPalette } from '../components/builder/BlockPalette';
import { SortableBlockItem } from '../components/builder/SortableBlockItem';
import { BlockInspector } from '../components/builder/BlockInspector';
import { RevisionHistoryDrawer } from '../components/revisions/RevisionHistoryDrawer';
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  Save,
  Eye,
  Globe,
  Loader2,
  AlertCircle,
  CheckCircle2,
  History,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// API helpers
// ---------------------------------------------------------------------------

async function fetchPage(id: string) {
  const res = await fetch(`/api/v1/pages/${id}`, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to load page');
  return res.json();
}

async function savePage(id: string, body: object) {
  const res = await fetch(`/api/v1/pages/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error('Failed to save page metadata');
  return res.json();
}

async function saveBlocks(id: string, blocks: PageBlock[]) {
  const payload = blocks.map((b, i) => ({
    ...b,
    orderIndex: i,
  }));
  const res = await fetch(`/api/v1/pages/${id}/blocks`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ blocks: payload }),
  });
  if (!res.ok) throw new Error('Failed to save page blocks');
  return res.json();
}

// ---------------------------------------------------------------------------
// Default block content for each type
// ---------------------------------------------------------------------------

function defaultContent(type: BlockType): Record<string, any> {
  switch (type) {
    case 'hero':
      return {
        eyebrow: 'Software Developer',
        title: 'Building digital products that matter.',
        description: '',
        primaryCtaLabel: 'View Projects',
        primaryCtaUrl: '#projects',
        secondaryCtaLabel: 'Get In Touch',
        secondaryCtaUrl: '#contact',
      };
    case 'stats':
      return {
        items: [
          { value: '', suffix: '+', label: 'Projects Completed' },
          { value: '', suffix: '+', label: 'Years Experience' },
          { value: '', suffix: '', label: 'Technologies' },
        ],
      };
    case 'about':
      return {
        headline: 'About Me',
        bio: '',
        location: '',
        experienceYears: '',
      };
    case 'projects':
      return { headline: 'Projects', subheadline: '', limit: 6 };
    case 'skills':
      return { headline: 'Skills & Technologies', subheadline: '' };
    case 'services':
      return { headline: 'Services', subheadline: '' };
    case 'experience':
      return { headline: 'Work Experience', subheadline: '' };
    case 'testimonials':
      return { headline: 'Testimonials', subheadline: '' };
    case 'contact_cta':
      return {
        headline: 'Ready to collaborate?',
        description: '',
        buttonLabel: 'Get in touch',
        buttonUrl: '',
      };
    case 'rich_text':
      return { headline: '', body: '' };
    default:
      return {};
  }
}

// ---------------------------------------------------------------------------
// Device preview widths
// ---------------------------------------------------------------------------

type DeviceMode = 'desktop' | 'tablet' | 'mobile';

const deviceWidths: Record<DeviceMode, string> = {
  desktop: 'w-full',
  tablet: 'max-w-[768px]',
  mobile: 'max-w-[375px]',
};

// ---------------------------------------------------------------------------
// Toast notification (inline, no library needed)
// ---------------------------------------------------------------------------

type ToastState = { type: 'success' | 'error' | 'saving'; message: string } | null;

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function PageBuilderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // ---- Remote data ---------------------------------------------------------
  const {
    data: pageData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['page', id],
    queryFn: () => fetchPage(id!),
    enabled: !!id,
  });

  // ---- Local builder state -------------------------------------------------
  const [blocks, setBlocks] = useState<PageBlock[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [device, setDevice] = useState<DeviceMode>('desktop');
  const [toast, setToast] = useState<ToastState>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Seed local blocks from server when page loads
  useEffect(() => {
    if (pageData?.blocks) {
      setBlocks(pageData.blocks);
      setIsDirty(false);
    }
  }, [pageData]);

  // Auto-dismiss toast
  useEffect(() => {
    if (toast && toast.type !== 'saving') {
      const t = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [toast]);

  // ---- DnD -----------------------------------------------------------------
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setBlocks((prev) => {
      const oldIdx = prev.findIndex((b) => b.id === active.id);
      const newIdx = prev.findIndex((b) => b.id === over.id);
      return arrayMove(prev, oldIdx, newIdx);
    });
    setIsDirty(true);
  }, []);

  // ---- Block operations ----------------------------------------------------
  const handleAddBlock = useCallback((type: BlockType) => {
    const newBlock: PageBlock = {
      id: crypto.randomUUID(),
      pageId: id!,
      blockType: type,
      orderIndex: 0, // will be recalculated on save
      isVisible: true,
      settings: {},
      content: defaultContent(type),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setBlocks((prev) => [...prev, newBlock]);
    setSelectedBlockId(newBlock.id);
    setIsDirty(true);
  }, [id]);

  const handleMoveUp = useCallback((index: number) => {
    if (index === 0) return;
    setBlocks((prev) => arrayMove(prev, index, index - 1));
    setIsDirty(true);
  }, []);

  const handleMoveDown = useCallback((index: number) => {
    setBlocks((prev) => {
      if (index >= prev.length - 1) return prev;
      return arrayMove(prev, index, index + 1);
    });
    setIsDirty(true);
  }, []);

  const handleToggleVisibility = useCallback((blockId: string) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, isVisible: !b.isVisible } : b))
    );
    setIsDirty(true);
  }, []);

  const handleDuplicate = useCallback((blockId: string) => {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === blockId);
      if (idx === -1) return prev;
      const original = prev[idx];
      const clone: PageBlock = {
        ...(original as PageBlock),
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const next = [...prev];
      next.splice(idx + 1, 0, clone);
      return next;
    });
    setIsDirty(true);
  }, []);

  const handleDeleteBlock = useCallback((blockId: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== blockId));
    setSelectedBlockId((sel) => (sel === blockId ? null : sel));
    setIsDirty(true);
  }, []);

  const handleUpdateContent = useCallback(
    (content: Record<string, any>) => {
      setBlocks((prev) =>
        prev.map((b) => (b.id === selectedBlockId ? { ...b, content } : b))
      );
      setIsDirty(true);
    },
    [selectedBlockId]
  );

  const handleUpdateSettings = useCallback(
    (settings: Record<string, any>) => {
      setBlocks((prev) =>
        prev.map((b) => (b.id === selectedBlockId ? { ...b, settings } : b))
      );
      setIsDirty(true);
    },
    [selectedBlockId]
  );

  // ---- Save ----------------------------------------------------------------
  const saveMutation = useMutation({
    mutationFn: async (status: 'draft' | 'published') => {
      setToast({ type: 'saving', message: 'Saving…' });
      // Save page status
      await savePage(id!, { status });
      // Save blocks
      await saveBlocks(id!, blocks);
    },
    onSuccess: (_, status) => {
      queryClient.invalidateQueries({ queryKey: ['page', id] });
      queryClient.invalidateQueries({ queryKey: ['pages'] });
      setIsDirty(false);
      setToast({
        type: 'success',
        message: status === 'published' ? 'Page published!' : 'Draft saved.',
      });
    },
    onError: (err: Error) => {
      setToast({ type: 'error', message: err.message });
    },
  });

  const previewMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/v1/pages/${id}/preview-token`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to generate preview token');
      const data = await res.json();
      return data.data;
    },
    onSuccess: (data) => {
      const fullUrl = `${window.location.origin}${data.previewUrl}`;
      window.open(fullUrl, '_blank');
      setToast({ type: 'success', message: 'Preview token generated (valid 15m).' });
    },
    onError: (err: Error) => {
      setToast({ type: 'error', message: err.message });
    },
  });

  // ---- Derived -------------------------------------------------------------
  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) ?? null;

  // ---- Loading / Error states ---------------------------------------------
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !pageData) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-background text-text-base">
        <AlertCircle className="h-10 w-10 text-error" />
        <p className="font-semibold">Could not load page.</p>
        <button
          onClick={() => navigate('/pages')}
          className="text-sm text-primary hover:underline"
        >
          ← Back to Pages
        </button>
      </div>
    );
  }

  // =========================================================================
  // Render
  // =========================================================================
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background text-text-base">
      {/* ------------------------------------------------------------------ */}
      {/* Top Bar                                                              */}
      {/* ------------------------------------------------------------------ */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-surface px-4 gap-3">
        {/* Left: back + title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigate('/pages')}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-muted hover:bg-surface-elevated hover:text-text-base transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted leading-none">
              Page Builder
            </p>
            <h1 className="truncate text-sm font-bold text-text-base leading-tight">
              {pageData.title}
            </h1>
          </div>
          {isDirty && (
            <span className="text-[10px] font-semibold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full shrink-0">
              Unsaved changes
            </span>
          )}
        </div>

        {/* Center: device toggle */}
        <div className="flex items-center gap-1 rounded-xl border border-border bg-surface-elevated p-1">
          {([
            { mode: 'desktop' as DeviceMode, Icon: Monitor, label: 'Desktop' },
            { mode: 'tablet' as DeviceMode, Icon: Tablet, label: 'Tablet' },
            { mode: 'mobile' as DeviceMode, Icon: Smartphone, label: 'Mobile' },
          ] as const).map(({ mode, Icon, label }) => (
            <button
              key={mode}
              title={label}
              onClick={() => setDevice(mode)}
              className={`flex h-7 w-8 items-center justify-center rounded-lg transition-colors ${
                device === mode
                  ? 'bg-primary text-white'
                  : 'text-text-muted hover:text-text-base'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsHistoryOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-text-base hover:bg-surface-elevated/80 transition-colors"
            title="Revision History"
          >
            <History className="h-3.5 w-3.5 text-text-muted" />
            <span>History</span>
          </button>
          <button
            type="button"
            onClick={() => previewMutation.mutate()}
            disabled={previewMutation.isPending}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-text-base hover:bg-surface-elevated/80 transition-colors disabled:opacity-50"
            title="Open Secure Preview"
          >
            {previewMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            ) : (
              <Eye className="h-3.5 w-3.5 text-text-muted" />
            )}
            <span>Preview</span>
          </button>
          <button
            onClick={() => saveMutation.mutate('draft')}
            disabled={saveMutation.isPending}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-text-base hover:bg-surface-elevated/80 transition-colors disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            onClick={() => saveMutation.mutate('published')}
            disabled={saveMutation.isPending}
            className="flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            {saveMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Globe className="h-3.5 w-3.5" />
            )}
            Publish
          </button>
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Body: Palette | Canvas | Inspector                                   */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left — Block Palette */}
        <aside className="w-56 shrink-0 overflow-y-auto border-r border-border bg-surface">
          <BlockPalette onAddBlock={handleAddBlock} />
        </aside>

        {/* Center — Canvas */}
        <main className="flex flex-1 flex-col overflow-y-auto bg-surface-elevated/40 p-4">
          <div
            className={`mx-auto w-full transition-all duration-300 ${deviceWidths[device]}`}
          >
            {blocks.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border py-24 text-center">
                <Eye className="h-10 w-10 text-text-muted mb-3" />
                <p className="font-semibold text-text-base">Canvas is empty</p>
                <p className="mt-1 text-xs text-text-muted">
                  Add blocks from the left panel to build your page.
                </p>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={blocks.map((b) => b.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {blocks.map((block, index) => (
                      <SortableBlockItem
                        key={block.id}
                        block={block}
                        isSelected={selectedBlockId === block.id}
                        onSelect={() =>
                          setSelectedBlockId((sel) =>
                            sel === block.id ? null : block.id
                          )
                        }
                        onMoveUp={() => handleMoveUp(index)}
                        onMoveDown={() => handleMoveDown(index)}
                        onToggleVisibility={() => handleToggleVisibility(block.id)}
                        onDuplicate={() => handleDuplicate(block.id)}
                        onDelete={() => handleDeleteBlock(block.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>
        </main>

        {/* Right — Inspector */}
        <aside className="w-72 shrink-0 overflow-y-auto border-l border-border bg-surface">
          <BlockInspector
            block={selectedBlock}
            onUpdateContent={handleUpdateContent}
            onUpdateSettings={handleUpdateSettings}
            onClose={() => setSelectedBlockId(null)}
          />
        </aside>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Toast notification                                                   */}
      {/* ------------------------------------------------------------------ */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold shadow-lg transition-all ${
            toast.type === 'success'
              ? 'bg-success/10 text-success border border-success/20'
              : toast.type === 'error'
              ? 'bg-error/10 text-error border border-error/20'
              : 'bg-surface border border-border text-text-base'
          }`}
        >
          {toast.type === 'saving' && <Loader2 className="h-4 w-4 animate-spin" />}
          {toast.type === 'success' && <CheckCircle2 className="h-4 w-4" />}
          {toast.type === 'error' && <AlertCircle className="h-4 w-4" />}
          {toast.message}
        </div>
      )}
      {/* Revision History Drawer */}
      <RevisionHistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        entityType="page"
        entityId={id!}
        onRestoreSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['page', id] });
          setToast({ type: 'success', message: 'Page revision restored!' });
        }}
      />
    </div>
  );
}

export default PageBuilderPage;

