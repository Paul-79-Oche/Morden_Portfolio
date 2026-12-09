import React from 'react';
import type { PageBlock } from '@portfolio/types';
import { X, Plus, Trash2, Sliders } from 'lucide-react';

interface BlockInspectorProps {
  block: PageBlock | null;
  onUpdateContent: (content: Record<string, any>) => void;
  onUpdateSettings: (settings: Record<string, any>) => void;
  onClose: () => void;
}

export const BlockInspector: React.FC<BlockInspectorProps> = ({
  block,
  onUpdateContent,
  onUpdateSettings,
  onClose,
}) => {
  if (!block) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center border-l border-border bg-surface text-xs text-text-muted">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-elevated text-text-muted mb-2">
          <Sliders className="h-5 w-5" />
        </div>
        <p className="font-semibold text-text-base">No Block Selected</p>
        <p className="text-[11px] mt-1 max-w-xs">
          Click on any block on the page canvas to edit its properties, text, and layout settings.
        </p>
      </div>
    );
  }

  const { blockType, content = {}, settings = {} } = block;

  const handleFieldChange = (field: string, value: any) => {
    onUpdateContent({
      ...content,
      [field]: value,
    });
  };

  return (
    <div className="flex h-full flex-col border-l border-border bg-surface text-xs">
      {/* Inspector Header */}
      <div className="flex items-center justify-between border-b border-border p-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
            Inspector
          </span>
          <h3 className="font-bold text-text-base capitalize">
            {blockType.replace('_', ' ')} Settings
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-text-muted hover:bg-surface-elevated hover:text-text-base"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Inspector Form Fields */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* HERO BLOCK */}
        {blockType === 'hero' && (
          <>
            <div>
              <label className="block font-semibold text-text-base mb-1">Eyebrow / Subtitle</label>
              <input
                type="text"
                value={content.eyebrow || ''}
                onChange={(e) => handleFieldChange('eyebrow', e.target.value)}
                placeholder="e.g. Senior Software Engineer"
                className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-text-base mb-1">Main Headline *</label>
              <textarea
                rows={2}
                value={content.title || ''}
                onChange={(e) => handleFieldChange('title', e.target.value)}
                placeholder="Core brand positioning headline..."
                className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-text-base mb-1">Description / Bio</label>
              <textarea
                rows={3}
                value={content.description || ''}
                onChange={(e) => handleFieldChange('description', e.target.value)}
                placeholder="Short personal summary..."
                className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-text-base mb-1">Primary Button</label>
                <input
                  type="text"
                  value={content.primaryCtaLabel || ''}
                  onChange={(e) => handleFieldChange('primaryCtaLabel', e.target.value)}
                  placeholder="View Projects"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-text-base mb-1">Link URL</label>
                <input
                  type="text"
                  value={content.primaryCtaUrl || ''}
                  onChange={(e) => handleFieldChange('primaryCtaUrl', e.target.value)}
                  placeholder="#projects"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-text-base mb-1">Secondary Button</label>
                <input
                  type="text"
                  value={content.secondaryCtaLabel || ''}
                  onChange={(e) => handleFieldChange('secondaryCtaLabel', e.target.value)}
                  placeholder="Get In Touch"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-text-base mb-1">Link URL</label>
                <input
                  type="text"
                  value={content.secondaryCtaUrl || ''}
                  onChange={(e) => handleFieldChange('secondaryCtaUrl', e.target.value)}
                  placeholder="#contact"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        {/* STATS BLOCK */}
        {blockType === 'stats' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-text-base">Metric Counters</label>
              <button
                type="button"
                onClick={() => {
                  const items = content.items || [];
                  handleFieldChange('items', [...items, { value: '10', suffix: '+', label: 'Metric' }]);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
              >
                <Plus className="h-3 w-3" />
                <span>Add Metric</span>
              </button>
            </div>

            {(content.items || []).map((item: any, idx: number) => (
              <div key={idx} className="rounded-xl border border-border p-3 space-y-2 bg-surface-elevated/60">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[11px] text-text-muted">Stat #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const items = [...content.items];
                      items.splice(idx, 1);
                      handleFieldChange('items', items);
                    }}
                    className="text-text-muted hover:text-error"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={item.value || ''}
                    onChange={(e) => {
                      const items = [...content.items];
                      items[idx] = { ...items[idx], value: e.target.value };
                      handleFieldChange('items', items);
                    }}
                    placeholder="Value (e.g. 4)"
                    className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text-base"
                  />
                  <input
                    type="text"
                    value={item.suffix || ''}
                    onChange={(e) => {
                      const items = [...content.items];
                      items[idx] = { ...items[idx], suffix: e.target.value };
                      handleFieldChange('items', items);
                    }}
                    placeholder="Suffix (+, %)"
                    className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text-base"
                  />
                </div>

                <input
                  type="text"
                  value={item.label || ''}
                  onChange={(e) => {
                    const items = [...content.items];
                    items[idx] = { ...items[idx], label: e.target.value };
                    handleFieldChange('items', items);
                  }}
                  placeholder="Label (e.g. Years Experience)"
                  className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text-base"
                />
              </div>
            ))}
          </div>
        )}

        {/* ABOUT BLOCK */}
        {blockType === 'about' && (
          <>
            <div>
              <label className="block font-semibold text-text-base mb-1">Headline</label>
              <input
                type="text"
                value={content.headline || ''}
                onChange={(e) => handleFieldChange('headline', e.target.value)}
                placeholder="About Paul Augustine Owoicho"
                className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-text-base mb-1">Bio Text</label>
              <textarea
                rows={4}
                value={content.bio || ''}
                onChange={(e) => handleFieldChange('bio', e.target.value)}
                placeholder="Developer journey, philosophy, and expertise..."
                className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-text-base mb-1">Location</label>
                <input
                  type="text"
                  value={content.location || ''}
                  onChange={(e) => handleFieldChange('location', e.target.value)}
                  placeholder="Lagos, Nigeria"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-text-base mb-1">Years Experience</label>
                <input
                  type="number"
                  value={content.experienceYears || ''}
                  onChange={(e) => handleFieldChange('experienceYears', Number(e.target.value))}
                  placeholder="4"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        {/* PROJECTS, SKILLS, SERVICES, EXPERIENCE, TESTIMONIALS */}
        {['projects', 'skills', 'services', 'experience', 'testimonials'].includes(blockType) && (
          <>
            <div>
              <label className="block font-semibold text-text-base mb-1">Section Headline</label>
              <input
                type="text"
                value={content.headline || ''}
                onChange={(e) => handleFieldChange('headline', e.target.value)}
                placeholder="Section Title"
                className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-text-base mb-1">Subheadline</label>
              <input
                type="text"
                value={content.subheadline || ''}
                onChange={(e) => handleFieldChange('subheadline', e.target.value)}
                placeholder="Supporting description..."
                className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
              />
            </div>

            {blockType === 'projects' && (
              <div>
                <label className="block font-semibold text-text-base mb-1">Max Items to Display</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={content.limit || 6}
                  onChange={(e) => handleFieldChange('limit', Number(e.target.value))}
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>
            )}
          </>
        )}

        {/* CONTACT CTA BLOCK */}
        {blockType === 'contact_cta' && (
          <>
            <div>
              <label className="block font-semibold text-text-base mb-1">Headline</label>
              <input
                type="text"
                value={content.headline || ''}
                onChange={(e) => handleFieldChange('headline', e.target.value)}
                placeholder="Ready to collaborate?"
                className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-text-base mb-1">Description</label>
              <textarea
                rows={2}
                value={content.description || ''}
                onChange={(e) => handleFieldChange('description', e.target.value)}
                placeholder="Inquiry call-out text..."
                className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-text-base mb-1">Button Label</label>
                <input
                  type="text"
                  value={content.buttonLabel || ''}
                  onChange={(e) => handleFieldChange('buttonLabel', e.target.value)}
                  placeholder="Get in touch"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-text-base mb-1">Button Link</label>
                <input
                  type="text"
                  value={content.buttonUrl || ''}
                  onChange={(e) => handleFieldChange('buttonUrl', e.target.value)}
                  placeholder="mailto:..."
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        {/* RICH TEXT BLOCK */}
        {blockType === 'rich_text' && (
          <>
            <div>
              <label className="block font-semibold text-text-base mb-1">Headline</label>
              <input
                type="text"
                value={content.headline || ''}
                onChange={(e) => handleFieldChange('headline', e.target.value)}
                placeholder="Custom Section Headline"
                className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-text-base mb-1">Content Body</label>
              <textarea
                rows={6}
                value={content.body || ''}
                onChange={(e) => handleFieldChange('body', e.target.value)}
                placeholder="Write freeform paragraphs or custom content..."
                className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-text-base focus:border-primary focus:outline-none"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

