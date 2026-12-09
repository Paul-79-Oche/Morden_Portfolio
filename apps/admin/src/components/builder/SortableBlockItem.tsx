import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { PageBlock } from '@portfolio/types';
import { CanvasBlockPreview } from './CanvasBlockPreview';
import {
  GripVertical,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  ChevronUp,
  ChevronDown,
  Settings,
} from 'lucide-react';

interface SortableBlockItemProps {
  block: PageBlock;
  index?: number;
  totalBlocks?: number;
  isSelected: boolean;
  onSelect: () => void;
  onDuplicate: () => void;
  onToggleVisibility: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
  onSettings?: () => void;
}

export const SortableBlockItem: React.FC<SortableBlockItemProps> = ({
  block,
  isSelected,
  onSelect,
  onDuplicate,
  onToggleVisibility,
  onMoveUp,
  onMoveDown,
  onDelete,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative rounded-2xl border transition-all ${
        isDragging
          ? 'opacity-40 z-50 shadow-2xl scale-[1.02]'
          : isSelected
          ? 'border-primary ring-2 ring-primary/20 bg-surface shadow-md'
          : 'border-border bg-surface hover:border-border-strong hover:shadow-xs'
      } ${!block.isVisible ? 'opacity-50 bg-surface-elevated/40' : ''}`}
    >
      {/* Block Header Bar */}
      <div
        className={`flex items-center justify-between border-b px-4 py-2.5 text-xs transition-colors rounded-t-2xl ${
          isSelected
            ? 'border-primary/30 bg-primary/5'
            : 'border-border/80 bg-surface-elevated/60'
        }`}
      >
        {/* Left: Drag Handle & Type */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="cursor-grab p-1 text-text-muted hover:text-text-base active:cursor-grabbing focus:outline-none"
            title="Drag to reorder block"
          >
            <GripVertical className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onSelect}
            className="flex items-center gap-2 font-semibold text-text-base hover:text-primary transition-colors text-left"
          >
            <span className="capitalize">{block.blockType.replace('_', ' ')}</span>
            <span className="font-mono text-[10px] text-text-muted bg-surface px-1.5 py-0.5 rounded border border-border/80 uppercase">
              Block
            </span>
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onMoveUp}
            className="rounded p-1 text-text-muted hover:bg-surface hover:text-text-base transition-colors"
            title="Move Block Up"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onMoveDown}
            className="rounded p-1 text-text-muted hover:bg-surface hover:text-text-base transition-colors"
            title="Move Block Down"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleVisibility}
            className="rounded p-1 text-text-muted hover:bg-surface hover:text-text-base transition-colors"
            title={block.isVisible ? 'Hide Block' : 'Show Block'}
          >
            {block.isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5 text-highlight" />}
          </button>

          <button
            type="button"
            onClick={onDuplicate}
            className="rounded p-1 text-text-muted hover:bg-surface hover:text-text-base transition-colors"
            title="Duplicate Block"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onSelect}
            className={`rounded p-1 transition-colors ${
              isSelected ? 'bg-primary text-white' : 'text-text-muted hover:bg-surface hover:text-text-base'
            }`}
            title="Configure Block"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onDelete}
            className="rounded p-1 text-text-muted hover:bg-error/10 hover:text-error transition-colors"
            title="Delete Block"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Visual Canvas Content */}
      <div onClick={onSelect} className="cursor-pointer">
        <CanvasBlockPreview block={block} />
      </div>
    </div>
  );
};

