import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { ThemeSettings, ApiResponse } from '@portfolio/types';
import {
  Palette,
  RotateCcw,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sparkles,
} from 'lucide-react';

const BRAND_DEFAULTS: Omit<ThemeSettings, 'id' | 'updatedAt'> = {
  primaryColor: '#4F46E5',
  primaryDarkColor: '#3730A3',
  accentColor: '#E07A6F',
  highlightColor: '#F59E0B',
  lightBg: '#F8FAFC',
  lightSurface: '#FFFFFF',
  lightText: '#0F172A',
  lightMuted: '#475569',
  lightBorder: '#E2E8F0',
  darkBg: '#0B1020',
  darkSurface: '#121A2F',
  darkText: '#E2E8F0',
  darkMuted: '#94A3B8',
  darkBorder: '#24304A',
  borderRadius: '0.75rem',
};

export const ThemeEditorPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [tokens, setTokens] = useState<Omit<ThemeSettings, 'id' | 'updatedAt'>>(BRAND_DEFAULTS);
  const [previewMode, setPreviewMode] = useState<'light' | 'dark'>('light');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const { data: themeData, isLoading } = useQuery({
    queryKey: ['settings-theme'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<ThemeSettings>>('/settings/theme');
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
  });

  useEffect(() => {
    if (themeData) {
      setTokens({
        primaryColor: themeData.primaryColor || BRAND_DEFAULTS.primaryColor,
        primaryDarkColor: themeData.primaryDarkColor || BRAND_DEFAULTS.primaryDarkColor,
        accentColor: themeData.accentColor || BRAND_DEFAULTS.accentColor,
        highlightColor: themeData.highlightColor || BRAND_DEFAULTS.highlightColor,
        lightBg: themeData.lightBg || BRAND_DEFAULTS.lightBg,
        lightSurface: themeData.lightSurface || BRAND_DEFAULTS.lightSurface,
        lightText: themeData.lightText || BRAND_DEFAULTS.lightText,
        lightMuted: themeData.lightMuted || BRAND_DEFAULTS.lightMuted,
        lightBorder: themeData.lightBorder || BRAND_DEFAULTS.lightBorder,
        darkBg: themeData.darkBg || BRAND_DEFAULTS.darkBg,
        darkSurface: themeData.darkSurface || BRAND_DEFAULTS.darkSurface,
        darkText: themeData.darkText || BRAND_DEFAULTS.darkText,
        darkMuted: themeData.darkMuted || BRAND_DEFAULTS.darkMuted,
        darkBorder: themeData.darkBorder || BRAND_DEFAULTS.darkBorder,
        borderRadius: themeData.borderRadius || BRAND_DEFAULTS.borderRadius,
      });
    }
  }, [themeData]);

  const saveMutation = useMutation({
    mutationFn: async (payload: Partial<ThemeSettings>) => {
      const { data } = await api.put<ApiResponse<ThemeSettings>>('/settings/theme', payload);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-theme'] });
      setStatusMessage({ type: 'success', text: 'Brand theme tokens saved and published!' });
      setTimeout(() => setStatusMessage(null), 3500);
    },
    onError: (err: any) => {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to save theme settings' });
    },
  });

  const handleResetToDefaults = () => {
    setTokens({ ...BRAND_DEFAULTS });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(tokens);
  };

  const updateToken = (key: keyof typeof BRAND_DEFAULTS, val: string) => {
    setTokens((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text flex items-center gap-2">
            <Palette className="w-6 h-6 text-primary" />
            Theme & Design Tokens
          </h1>
          <p className="text-text-muted text-sm mt-1">
            Safely customize visual brand tokens, colors, surfaces, and geometry without touching source code.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleResetToDefaults}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg bg-surface hover:bg-border text-text border border-border transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Defaults
          </button>
          <button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-primary hover:bg-primary/90 text-white shadow-sm transition-all disabled:opacity-60"
          >
            {saveMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Theme
          </button>
        </div>
      </div>

      {/* Notifications */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span className="text-sm font-medium">{statusMessage.text}</span>
        </div>
      )}

      {isLoading ? (
        <div className="py-12 flex justify-center items-center text-text-muted">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Loading theme tokens...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Token Editors Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* Brand Colors */}
            <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-semibold text-text flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                Brand Color Tokens
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ColorInput
                  label="Primary Accent"
                  tokenKey="primaryColor"
                  value={tokens.primaryColor}
                  onChange={(v) => updateToken('primaryColor', v)}
                />
                <ColorInput
                  label="Primary Dark / Active"
                  tokenKey="primaryDarkColor"
                  value={tokens.primaryDarkColor}
                  onChange={(v) => updateToken('primaryDarkColor', v)}
                />
                <ColorInput
                  label="Secondary Accent"
                  tokenKey="accentColor"
                  value={tokens.accentColor}
                  onChange={(v) => updateToken('accentColor', v)}
                />
                <ColorInput
                  label="Highlight / Warning"
                  tokenKey="highlightColor"
                  value={tokens.highlightColor}
                  onChange={(v) => updateToken('highlightColor', v)}
                />
              </div>
            </div>

            {/* Light Mode Surfaces */}
            <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-semibold text-text">Light Theme Surfaces & Text</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ColorInput
                  label="Background"
                  tokenKey="lightBg"
                  value={tokens.lightBg}
                  onChange={(v) => updateToken('lightBg', v)}
                />
                <ColorInput
                  label="Surface Card"
                  tokenKey="lightSurface"
                  value={tokens.lightSurface}
                  onChange={(v) => updateToken('lightSurface', v)}
                />
                <ColorInput
                  label="Primary Text"
                  tokenKey="lightText"
                  value={tokens.lightText}
                  onChange={(v) => updateToken('lightText', v)}
                />
                <ColorInput
                  label="Muted Text"
                  tokenKey="lightMuted"
                  value={tokens.lightMuted}
                  onChange={(v) => updateToken('lightMuted', v)}
                />
                <ColorInput
                  label="Border"
                  tokenKey="lightBorder"
                  value={tokens.lightBorder}
                  onChange={(v) => updateToken('lightBorder', v)}
                />
              </div>
            </div>

            {/* Dark Mode Surfaces */}
            <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-semibold text-text">Dark Theme Surfaces & Text</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ColorInput
                  label="Background"
                  tokenKey="darkBg"
                  value={tokens.darkBg}
                  onChange={(v) => updateToken('darkBg', v)}
                />
                <ColorInput
                  label="Surface Card"
                  tokenKey="darkSurface"
                  value={tokens.darkSurface}
                  onChange={(v) => updateToken('darkSurface', v)}
                />
                <ColorInput
                  label="Primary Text"
                  tokenKey="darkText"
                  value={tokens.darkText}
                  onChange={(v) => updateToken('darkText', v)}
                />
                <ColorInput
                  label="Muted Text"
                  tokenKey="darkMuted"
                  value={tokens.darkMuted}
                  onChange={(v) => updateToken('darkMuted', v)}
                />
                <ColorInput
                  label="Border"
                  tokenKey="darkBorder"
                  value={tokens.darkBorder}
                  onChange={(v) => updateToken('darkBorder', v)}
                />
              </div>
            </div>

            {/* Geometry */}
            <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-semibold text-text">Geometry & Border Radius</h3>
              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                  Corner Radius
                </label>
                <div className="flex gap-3">
                  {['0.375rem', '0.5rem', '0.75rem', '1rem', '1.5rem'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => updateToken('borderRadius', r)}
                      className={`px-3 py-1.5 text-xs font-mono font-medium rounded-lg border transition-all ${
                        tokens.borderRadius === r
                          ? 'border-primary bg-primary/10 text-primary font-bold'
                          : 'border-border bg-background text-text-muted hover:text-text'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Live Preview Column */}
          <div className="lg:col-span-5">
            <div className="sticky top-6 bg-surface border border-border rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <h3 className="text-sm font-semibold text-text flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-primary" />
                  Live Token Preview
                </h3>
                <div className="flex bg-background border border-border rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('light')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                      previewMode === 'light'
                        ? 'bg-surface text-text shadow-xs'
                        : 'text-text-muted hover:text-text'
                    }`}
                  >
                    Light
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('dark')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                      previewMode === 'dark'
                        ? 'bg-surface text-text shadow-xs'
                        : 'text-text-muted hover:text-text'
                    }`}
                  >
                    Dark
                  </button>
                </div>
              </div>

              {/* Dynamic Styled Sandbox Card */}
              <div
                style={{
                  backgroundColor: previewMode === 'light' ? tokens.lightBg : tokens.darkBg,
                  color: previewMode === 'light' ? tokens.lightText : tokens.darkText,
                  borderRadius: tokens.borderRadius,
                  border: `1px solid ${previewMode === 'light' ? tokens.lightBorder : tokens.darkBorder}`,
                  padding: '1.25rem',
                }}
                className="space-y-4 transition-colors"
              >
                {/* Simulated Card Surface */}
                <div
                  style={{
                    backgroundColor: previewMode === 'light' ? tokens.lightSurface : tokens.darkSurface,
                    borderRadius: tokens.borderRadius,
                    border: `1px solid ${previewMode === 'light' ? tokens.lightBorder : tokens.darkBorder}`,
                    padding: '1rem',
                  }}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span
                      style={{
                        backgroundColor: tokens.primaryColor,
                        color: '#FFFFFF',
                        borderRadius: tokens.borderRadius,
                        padding: '0.2rem 0.6rem',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                      }}
                    >
                      Featured Case Study
                    </span>
                    <span
                      style={{
                        color: tokens.highlightColor,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                      }}
                    >
                      ★ 4.9 Rating
                    </span>
                  </div>

                  <div>
                    <h4
                      style={{
                        color: previewMode === 'light' ? tokens.lightText : tokens.darkText,
                        fontWeight: 700,
                        fontSize: '1rem',
                      }}
                    >
                      Full-Stack Architecture
                    </h4>
                    <p
                      style={{
                        color: previewMode === 'light' ? tokens.lightMuted : tokens.darkMuted,
                        fontSize: '0.8125rem',
                        marginTop: '0.25rem',
                      }}
                    >
                      Designed with tokenized typography, accessible contrast, and reactive components.
                    </p>
                  </div>

                  {/* Button Row */}
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      style={{
                        backgroundColor: tokens.primaryColor,
                        color: '#FFFFFF',
                        borderRadius: tokens.borderRadius,
                        padding: '0.4rem 0.85rem',
                        fontSize: '0.8125rem',
                        fontWeight: 500,
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      Primary Action
                    </button>
                    <button
                      type="button"
                      style={{
                        backgroundColor: 'transparent',
                        color: tokens.accentColor,
                        borderRadius: tokens.borderRadius,
                        padding: '0.4rem 0.85rem',
                        fontSize: '0.8125rem',
                        fontWeight: 500,
                        border: `1px solid ${tokens.accentColor}`,
                        cursor: 'pointer',
                      }}
                    >
                      Accent Action
                    </button>
                  </div>
                </div>

                <div className="text-center text-[11px]" style={{ color: previewMode === 'light' ? tokens.lightMuted : tokens.darkMuted }}>
                  Preview renders dynamic CSS variables simulating frontend components.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface ColorInputProps {
  label: string;
  tokenKey: string;
  value: string;
  onChange: (v: string) => void;
}

const ColorInput: React.FC<ColorInputProps> = ({ label, value, onChange }) => {
  return (
    <div>
      <label className="block text-xs font-semibold text-text mb-1">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-9 h-9 rounded-lg border border-border cursor-pointer p-0.5 bg-background"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-3 py-1.5 text-xs font-mono bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-1 focus:ring-primary uppercase"
        />
      </div>
    </div>
  );
};

