import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { SeoSettings, Redirect, ApiResponse } from '@portfolio/types';
import { MediaPickerModal } from '../components/media/MediaPickerModal';
import { ConfirmDialog } from '../components/content/ConfirmDialog';
import {
  Globe,
  Search,
  Share2,
  ArrowRightLeft,
  Save,
  Plus,
  Trash2,
  Edit2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  ExternalLink,
  ShieldAlert,
  Sliders,
} from 'lucide-react';

export const SeoPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'meta' | 'social' | 'redirects'>('meta');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Media Picker state for OpenGraph image
  const [pickerOpen, setPickerOpen] = useState(false);

  // SEO settings form state
  const [seoForm, setSeoForm] = useState<Partial<SeoSettings>>({
    metaTitleTemplate: '%s | Paul Augustine Owoicho',
    defaultMetaDescription: '',
    canonicalBaseUrl: 'https://paulowoicho.dev',
    ogImageUrl: '',
    twitterHandle: '@paulowoicho',
    twitterCardType: 'summary_large_image',
    robotsIndex: true,
    robotsFollow: true,
  });

  // Redirect modal states
  const [redirectModalOpen, setRedirectModalOpen] = useState(false);
  const [editingRedirect, setEditingRedirect] = useState<Redirect | null>(null);
  const [deletingRedirectId, setDeletingRedirectId] = useState<string | null>(null);
  const [redirectSearchQuery, setRedirectSearchQuery] = useState('');
  const [redirectForm, setRedirectForm] = useState<{
    sourcePath: string;
    targetUrl: string;
    statusCode: number;
    isActive: boolean;
  }>({
    sourcePath: '',
    targetUrl: '',
    statusCode: 301,
    isActive: true,
  });

  // ─── Fetch SEO Settings ────────────────────────────────────────────────────
  const { data: seoData, isLoading: isSeoLoading } = useQuery({
    queryKey: ['seo-settings'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<SeoSettings>>('/seo/settings');
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
  });

  useEffect(() => {
    if (seoData) {
      setSeoForm({
        metaTitleTemplate: seoData.metaTitleTemplate || '%s | Paul Augustine Owoicho',
        defaultMetaDescription: seoData.defaultMetaDescription || '',
        canonicalBaseUrl: seoData.canonicalBaseUrl || 'https://paulowoicho.dev',
        ogImageUrl: seoData.ogImageUrl || '',
        twitterHandle: seoData.twitterHandle || '@paulowoicho',
        twitterCardType: seoData.twitterCardType || 'summary_large_image',
        robotsIndex: seoData.robotsIndex ?? true,
        robotsFollow: seoData.robotsFollow ?? true,
      });
    }
  }, [seoData]);

  // ─── Save SEO Settings Mutation ────────────────────────────────────────────
  const saveSeoMutation = useMutation({
    mutationFn: async (payload: Partial<SeoSettings>) => {
      const { data } = await api.put<ApiResponse<SeoSettings>>('/seo/settings', payload);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seo-settings'] });
      setStatusMessage({ type: 'success', text: 'Global SEO metadata saved and updated!' });
      setTimeout(() => setStatusMessage(null), 3500);
    },
    onError: (err: any) => {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to save SEO settings' });
    },
  });

  // ─── Fetch Redirects ───────────────────────────────────────────────────────
  const { data: redirectsList = [], isLoading: isRedirectsLoading } = useQuery({
    queryKey: ['redirects', redirectSearchQuery],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Redirect[]>>('/seo/redirects', {
        params: redirectSearchQuery ? { q: redirectSearchQuery } : undefined,
      });
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
  });

  // ─── Redirect Mutations ────────────────────────────────────────────────────
  const createRedirectMutation = useMutation({
    mutationFn: async (payload: typeof redirectForm) => {
      const { data } = await api.post<ApiResponse<Redirect>>('/seo/redirects', payload);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['redirects'] });
      setRedirectModalOpen(false);
      setStatusMessage({ type: 'success', text: 'Redirect rule created successfully!' });
      setTimeout(() => setStatusMessage(null), 3000);
    },
    onError: (err: any) => {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to create redirect' });
    },
  });

  const updateRedirectMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Partial<Redirect> }) => {
      const { data } = await api.put<ApiResponse<Redirect>>(`/seo/redirects/${id}`, payload);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['redirects'] });
      setRedirectModalOpen(false);
      setStatusMessage({ type: 'success', text: 'Redirect rule updated successfully!' });
      setTimeout(() => setStatusMessage(null), 3000);
    },
    onError: (err: any) => {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to update redirect' });
    },
  });

  const deleteRedirectMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<ApiResponse<Redirect>>(`/seo/redirects/${id}`);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['redirects'] });
      setDeletingRedirectId(null);
      setStatusMessage({ type: 'success', text: 'Redirect rule removed' });
      setTimeout(() => setStatusMessage(null), 3000);
    },
    onError: (err: any) => {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to delete redirect' });
    },
  });

  const handleOpenAddRedirect = () => {
    setEditingRedirect(null);
    setRedirectForm({
      sourcePath: '/',
      targetUrl: '',
      statusCode: 301,
      isActive: true,
    });
    setRedirectModalOpen(true);
  };

  const handleOpenEditRedirect = (item: Redirect) => {
    setEditingRedirect(item);
    setRedirectForm({
      sourcePath: item.sourcePath,
      targetUrl: item.targetUrl,
      statusCode: item.statusCode,
      isActive: item.isActive,
    });
    setRedirectModalOpen(true);
  };

  const handleToggleRedirectActive = (item: Redirect) => {
    updateRedirectMutation.mutate({
      id: item.id,
      payload: { isActive: !item.isActive },
    });
  };

  const handleRedirectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRedirect) {
      updateRedirectMutation.mutate({ id: editingRedirect.id, payload: redirectForm });
    } else {
      createRedirectMutation.mutate(redirectForm);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text flex items-center gap-2">
            <Globe className="w-6 h-6 text-primary" />
            SEO & Search Optimization
          </h1>
          <p className="text-text-muted text-sm mt-1">
            Configure global meta tags, OpenGraph previews, crawler indexing directives, and URL redirects.
          </p>
        </div>

        {activeTab !== 'redirects' ? (
          <button
            onClick={() => saveSeoMutation.mutate(seoForm)}
            disabled={saveSeoMutation.isPending}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-primary hover:bg-primary/90 text-white shadow-sm transition-all disabled:opacity-60"
          >
            {saveSeoMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save SEO Settings
          </button>
        ) : (
          <button
            onClick={handleOpenAddRedirect}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-primary hover:bg-primary/90 text-white shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Redirect Rule
          </button>
        )}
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

      {/* Tabs */}
      <div className="flex border-b border-border gap-2">
        <button
          onClick={() => setActiveTab('meta')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'meta'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          <Search className="w-4 h-4" />
          Global Meta & Snippet
        </button>
        <button
          onClick={() => setActiveTab('social')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'social'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          <Share2 className="w-4 h-4" />
          Social Cards & OpenGraph
        </button>
        <button
          onClick={() => setActiveTab('redirects')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'redirects'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          <ArrowRightLeft className="w-4 h-4" />
          URL Redirects ({redirectsList.length})
        </button>
      </div>

      {/* Tab 1: Global Meta */}
      {activeTab === 'meta' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-surface border border-border rounded-xl p-6 shadow-sm space-y-5">
            <div>
              <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                Title Template Format *
              </label>
              <input
                type="text"
                required
                value={seoForm.metaTitleTemplate || ''}
                onChange={(e) => setSeoForm({ ...seoForm, metaTitleTemplate: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <p className="text-[11px] text-text-muted mt-1">
                Use <code className="text-primary font-mono">%s</code> where page titles should be inserted.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                Default Meta Description
              </label>
              <textarea
                rows={3}
                value={seoForm.defaultMetaDescription || ''}
                onChange={(e) => setSeoForm({ ...seoForm, defaultMetaDescription: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <div className="flex justify-between items-center text-[11px] text-text-muted mt-1">
                <span>Recommended: 140 - 160 characters.</span>
                <span className={((seoForm.defaultMetaDescription?.length || 0) > 160) ? 'text-amber-500 font-medium' : ''}>
                  {seoForm.defaultMetaDescription?.length || 0} characters
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                Canonical Base URL
              </label>
              <input
                type="url"
                value={seoForm.canonicalBaseUrl || ''}
                onChange={(e) => setSeoForm({ ...seoForm, canonicalBaseUrl: e.target.value })}
                placeholder="https://paulowoicho.dev"
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary font-mono"
              />
              <p className="text-[11px] text-text-muted mt-1">
                Used to generate self-referencing canonical links and prevent duplicate content penalties.
              </p>
            </div>

            <div className="pt-4 border-t border-border space-y-3">
              <h3 className="text-sm font-semibold text-text flex items-center gap-2">
                <Sliders className="w-4 h-4 text-primary" />
                Search Engine Indexing Directives (robots.txt)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex items-center gap-3 p-3 bg-background border border-border rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(seoForm.robotsIndex)}
                    onChange={(e) => setSeoForm({ ...seoForm, robotsIndex: e.target.checked })}
                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                  />
                  <div>
                    <span className="text-sm font-medium text-text block">Allow Indexing (index)</span>
                    <span className="text-[11px] text-text-muted">Allow search engines to index pages.</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 bg-background border border-border rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(seoForm.robotsFollow)}
                    onChange={(e) => setSeoForm({ ...seoForm, robotsFollow: e.target.checked })}
                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                  />
                  <div>
                    <span className="text-sm font-medium text-text block">Follow Links (follow)</span>
                    <span className="text-[11px] text-text-muted">Allow crawlers to follow links on pages.</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Live Google Search Preview */}
          <div className="lg:col-span-5">
            <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-3 sticky top-6">
              <h3 className="text-sm font-semibold text-text flex items-center gap-1.5 pb-2 border-b border-border">
                <Search className="w-4 h-4 text-primary" />
                Google Search Result Preview
              </h3>

              <div className="p-4 bg-background border border-border rounded-lg space-y-1 font-sans">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-border flex items-center justify-center text-[10px] font-bold text-text-muted">
                    P
                  </div>
                  <div className="text-xs text-text-muted truncate">
                    {seoForm.canonicalBaseUrl || 'https://paulowoicho.dev'}
                  </div>
                </div>
                <div className="text-base text-blue-500 hover:underline cursor-pointer font-medium leading-snug">
                  {(seoForm.metaTitleTemplate || '%s').replace('%s', 'Full-Stack Architecture & Engineering')}
                </div>
                <div className="text-xs text-text-muted leading-relaxed line-clamp-2">
                  {seoForm.defaultMetaDescription ||
                    'Add a concise meta description to see how your website snippet will appear to prospective employers and clients in search engines.'}
                </div>
              </div>

              <p className="text-[11px] text-text-muted">
                Simulated presentation in desktop search engine results.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Social Cards & OpenGraph */}
      {activeTab === 'social' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-surface border border-border rounded-xl p-6 shadow-sm space-y-5">
            <div>
              <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                Default OpenGraph / Social Share Image
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={seoForm.ogImageUrl || ''}
                  onChange={(e) => setSeoForm({ ...seoForm, ogImageUrl: e.target.value })}
                  placeholder="https://.../og-image.jpg"
                  className="flex-1 px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                />
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="px-3 py-2 text-sm font-medium bg-surface border border-border rounded-lg hover:bg-border text-text flex items-center gap-1.5"
                >
                  <ImageIcon className="w-4 h-4" />
                  Select Media
                </button>
              </div>
              <p className="text-[11px] text-text-muted mt-1">
                Recommended aspect ratio: 1200x630px for high-definition previews across Twitter, LinkedIn, and Facebook.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                  Twitter / X Author Handle
                </label>
                <input
                  type="text"
                  value={seoForm.twitterHandle || ''}
                  onChange={(e) => setSeoForm({ ...seoForm, twitterHandle: e.target.value })}
                  placeholder="@handle"
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                  Twitter Card Display Type
                </label>
                <select
                  value={seoForm.twitterCardType || 'summary_large_image'}
                  onChange={(e) => setSeoForm({ ...seoForm, twitterCardType: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="summary_large_image">Large Image Card (Recommended)</option>
                  <option value="summary">Small Thumbnail Card</option>
                </select>
              </div>
            </div>
          </div>

          {/* Social Card Live Preview */}
          <div className="lg:col-span-5">
            <div className="bg-surface border border-border rounded-xl p-5 shadow-sm space-y-3 sticky top-6">
              <h3 className="text-sm font-semibold text-text flex items-center gap-1.5 pb-2 border-b border-border">
                <Share2 className="w-4 h-4 text-primary" />
                Social Card Share Preview
              </h3>

              <div className="border border-border rounded-xl overflow-hidden bg-background">
                {seoForm.ogImageUrl ? (
                  <img
                    src={seoForm.ogImageUrl}
                    alt="Social preview"
                    className="w-full h-44 object-cover border-b border-border"
                  />
                ) : (
                  <div className="w-full h-44 bg-border/40 flex flex-col items-center justify-center text-text-muted border-b border-border">
                    <ImageIcon className="w-8 h-8 opacity-40 mb-1" />
                    <span className="text-xs">No image specified (1200x630)</span>
                  </div>
                )}
                <div className="p-3 space-y-1">
                  <span className="text-[10px] text-text-muted font-mono uppercase">
                    {(seoForm.canonicalBaseUrl || 'paulowoicho.dev').replace(/^https?:\/\//, '')}
                  </span>
                  <h4 className="text-sm font-semibold text-text truncate">
                    Paul Augustine Owoicho — Senior Software Engineer
                  </h4>
                  <p className="text-xs text-text-muted line-clamp-2">
                    {seoForm.defaultMetaDescription ||
                      'Explore production architecture, case studies, and engineering capabilities.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: URL Redirects Manager */}
      {activeTab === 'redirects' && (
        <div className="bg-surface border border-border rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search redirects by path..."
                value={redirectSearchQuery}
                onChange={(e) => setRedirectSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <button
              onClick={handleOpenAddRedirect}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-primary hover:bg-primary/90 text-white shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              New Redirect
            </button>
          </div>

          {isRedirectsLoading ? (
            <div className="py-12 flex justify-center items-center text-text-muted">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Loading redirects...
            </div>
          ) : redirectsList.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-border rounded-lg">
              <ArrowRightLeft className="w-10 h-10 text-text-muted mx-auto mb-2 opacity-40" />
              <p className="text-sm font-medium text-text">No URL redirects created yet</p>
              <p className="text-xs text-text-muted mt-1">
                Configure 301 Permanent or 302 Temporary redirects to prevent 404s when updating legacy URLs.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-border rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-background text-text-muted uppercase tracking-wider font-semibold border-b border-border">
                  <tr>
                    <th className="p-3">Source Relative Path</th>
                    <th className="p-3">Destination Target</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Hits</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {redirectsList.map((item) => (
                    <tr key={item.id} className="hover:bg-background/50 transition-colors">
                      <td className="p-3 font-mono font-medium text-text">{item.sourcePath}</td>
                      <td className="p-3 font-mono text-text-muted truncate max-w-xs">{item.targetUrl}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
                            item.statusCode === 301
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : 'bg-amber-500/10 text-amber-500'
                          }`}
                        >
                          {item.statusCode === 301 ? '301 Permanent' : '302 Temporary'}
                        </span>
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => handleToggleRedirectActive(item)}
                          className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                            item.isActive
                              ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'
                              : 'bg-border text-text-muted hover:bg-border/80'
                          }`}
                        >
                          {item.isActive ? 'Active' : 'Disabled'}
                        </button>
                      </td>
                      <td className="p-3 text-text-muted font-mono">{item.hitCount || 0}</td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEditRedirect(item)}
                            className="p-1.5 text-text-muted hover:text-text rounded hover:bg-border transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeletingRedirectId(item.id)}
                            className="p-1.5 text-text-muted hover:text-rose-500 rounded hover:bg-rose-500/10 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      )}

      {/* Add / Edit Redirect Modal */}
      {redirectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-surface border border-border rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-base font-semibold text-text">
                {editingRedirect ? 'Edit Redirect Rule' : 'New Redirect Rule'}
              </h3>
              <button
                onClick={() => setRedirectModalOpen(false)}
                className="text-text-muted hover:text-text text-sm p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRedirectSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                  Source Path *
                </label>
                <input
                  type="text"
                  required
                  value={redirectForm.sourcePath}
                  onChange={(e) => setRedirectForm({ ...redirectForm, sourcePath: e.target.value })}
                  placeholder="/old-portfolio-link"
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                />
                <p className="text-[11px] text-text-muted mt-1">Must start with /</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                  Target Destination URL *
                </label>
                <input
                  type="text"
                  required
                  value={redirectForm.targetUrl}
                  onChange={(e) => setRedirectForm({ ...redirectForm, targetUrl: e.target.value })}
                  placeholder="/projects or https://..."
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                    Redirect Code
                  </label>
                  <select
                    value={redirectForm.statusCode}
                    onChange={(e) =>
                      setRedirectForm({ ...redirectForm, statusCode: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                  >
                    <option value={301}>301 (Permanent)</option>
                    <option value={302}>302 (Temporary)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                    Rule State
                  </label>
                  <select
                    value={redirectForm.isActive ? 'true' : 'false'}
                    onChange={(e) =>
                      setRedirectForm({ ...redirectForm, isActive: e.target.value === 'true' })
                    }
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="true">Active (Enabled)</option>
                    <option value="false">Disabled</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setRedirectModalOpen(false)}
                  className="px-3 py-2 text-sm font-medium text-text-muted hover:text-text rounded-lg hover:bg-border transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createRedirectMutation.isPending || updateRedirectMutation.isPending}
                  className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  {editingRedirect ? 'Update Rule' : 'Create Rule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deletingRedirectId !== null}
        title="Delete URL Redirect"
        message="Are you sure you want to permanently delete this redirect rule? Legacy requests to this path will result in 404."
        confirmLabel="Delete Rule"
        isDestructive
        onConfirm={() => {
          if (deletingRedirectId) {
            deleteRedirectMutation.mutate(deletingRedirectId);
          }
        }}
        onCancel={() => setDeletingRedirectId(null)}
      />

      {/* Media Picker Modal */}
      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => {
          setSeoForm({ ...seoForm, ogImageUrl: asset.cloudinaryUrl });
          setPickerOpen(false);
        }}
        title="Select OpenGraph Share Image"
      />
    </div>
  );
};

