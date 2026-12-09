import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { SiteSettings, SocialLink, ApiResponse } from '@portfolio/types';
import { MediaPickerModal } from '../components/media/MediaPickerModal';
import {
  Settings,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Globe,
  Mail,
  Phone,
  MapPin,
  Image as ImageIcon,
  FileText,
  AlertTriangle,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'general' | 'contact' | 'social'>('general');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Media picker states
  const [pickerTarget, setPickerTarget] = useState<'logo' | 'favicon' | 'resume' | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<SiteSettings>>({
    siteName: '',
    tagline: '',
    logoUrl: '',
    faviconUrl: '',
    footerText: '',
    maintenanceMode: false,
    contactEmail: '',
    contactPhone: '',
    contactLocation: '',
    resumeUrl: '',
    socialLinks: [],
  });

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings-site'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<SiteSettings>>('/settings/site');
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        siteName: settings.siteName || '',
        tagline: settings.tagline || '',
        logoUrl: settings.logoUrl || '',
        faviconUrl: settings.faviconUrl || '',
        footerText: settings.footerText || '',
        maintenanceMode: settings.maintenanceMode || false,
        contactEmail: settings.contactEmail || '',
        contactPhone: settings.contactPhone || '',
        contactLocation: settings.contactLocation || '',
        resumeUrl: settings.resumeUrl || '',
        socialLinks: settings.socialLinks || [],
      });
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async (payload: Partial<SiteSettings>) => {
      const { data } = await api.put<ApiResponse<SiteSettings>>('/settings/site', payload);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-site'] });
      setStatusMessage({ type: 'success', text: 'Global site settings saved successfully!' });
      setTimeout(() => setStatusMessage(null), 3500);
    },
    onError: (err: any) => {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to update settings' });
    },
  });

  const handleAddSocial = () => {
    const current = formData.socialLinks || [];
    setFormData({
      ...formData,
      socialLinks: [...current, { platform: 'GitHub', url: '', label: '' }],
    });
  };

  const handleUpdateSocial = (idx: number, field: keyof SocialLink, val: string) => {
    const list = [...(formData.socialLinks || [])];
    if (list[idx]) {
      list[idx] = { ...list[idx]!, [field]: val };
      setFormData({ ...formData, socialLinks: list });
    }
  };

  const handleDeleteSocial = (idx: number) => {
    const list = (formData.socialLinks || []).filter((_, i) => i !== idx);
    setFormData({ ...formData, socialLinks: list });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text flex items-center gap-2">
            <Settings className="w-6 h-6 text-primary" />
            Global Site Settings
          </h1>
          <p className="text-text-muted text-sm mt-1">
            Configure site branding, contact information, social links, and maintenance state.
          </p>
        </div>

        <button
          onClick={handleSubmit}
          disabled={saveMutation.isPending}
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-primary hover:bg-primary/90 text-white shadow-sm transition-all disabled:opacity-60"
        >
          {saveMutation.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save Settings
        </button>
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
          onClick={() => setActiveTab('general')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${
            activeTab === 'general'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          General & Branding
        </button>
        <button
          onClick={() => setActiveTab('contact')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${
            activeTab === 'contact'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          Contact & Resume
        </button>
        <button
          onClick={() => setActiveTab('social')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${
            activeTab === 'social'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          Social Media Links
        </button>
      </div>

      {isLoading ? (
        <div className="py-12 flex justify-center items-center text-text-muted">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Loading settings...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-xl p-6 shadow-sm space-y-6">
          {activeTab === 'general' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                    Site Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.siteName || ''}
                    onChange={(e) => setFormData({ ...formData, siteName: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <p className="text-[11px] text-text-muted mt-1">Displayed in title bars and meta descriptions.</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                    Tagline / Professional Catchphrase
                  </label>
                  <input
                    type="text"
                    value={formData.tagline || ''}
                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Logo & Favicon URLs with Media Picker triggers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                    Site Logo
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.logoUrl || ''}
                      onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                      placeholder="https://..."
                      className="flex-1 px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setPickerTarget('logo')}
                      className="px-3 py-2 text-sm font-medium bg-surface border border-border rounded-lg hover:bg-border text-text flex items-center gap-1.5"
                    >
                      <ImageIcon className="w-4 h-4" />
                      Browse
                    </button>
                  </div>
                  {formData.logoUrl && (
                    <div className="mt-2 p-2 bg-background border border-border rounded-lg inline-block">
                      <img src={formData.logoUrl} alt="Logo preview" className="h-8 max-w-[120px] object-contain" />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                    Favicon
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.faviconUrl || ''}
                      onChange={(e) => setFormData({ ...formData, faviconUrl: e.target.value })}
                      placeholder="https://.../favicon.ico"
                      className="flex-1 px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setPickerTarget('favicon')}
                      className="px-3 py-2 text-sm font-medium bg-surface border border-border rounded-lg hover:bg-border text-text flex items-center gap-1.5"
                    >
                      <ImageIcon className="w-4 h-4" />
                      Browse
                    </button>
                  </div>
                  {formData.faviconUrl && (
                    <div className="mt-2 p-2 bg-background border border-border rounded-lg inline-block">
                      <img src={formData.faviconUrl} alt="Favicon preview" className="w-6 h-6 object-contain" />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                  Footer Copyright Text
                </label>
                <input
                  type="text"
                  value={formData.footerText || ''}
                  onChange={(e) => setFormData({ ...formData, footerText: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="pt-3 border-t border-border">
                <div className="flex items-center justify-between p-4 rounded-xl bg-background border border-border">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className={`w-5 h-5 ${formData.maintenanceMode ? 'text-amber-500' : 'text-text-muted'}`} />
                    <div>
                      <h4 className="text-sm font-semibold text-text">Maintenance Mode</h4>
                      <p className="text-xs text-text-muted">
                        When enabled, public visitors will see a maintenance notice. Admin stays fully accessible.
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.maintenanceMode)}
                      onChange={(e) => setFormData({ ...formData, maintenanceMode: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-primary" />
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={formData.contactEmail || ''}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    placeholder="paul@example.com"
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-primary" />
                    Contact Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={formData.contactPhone || ''}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    placeholder="+234..."
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                  Primary Location
                </label>
                <input
                  type="text"
                  value={formData.contactLocation || ''}
                  onChange={(e) => setFormData({ ...formData, contactLocation: e.target.value })}
                  placeholder="Lagos, Nigeria"
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="pt-2">
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-primary" />
                  Resume / CV Document URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.resumeUrl || ''}
                    onChange={(e) => setFormData({ ...formData, resumeUrl: e.target.value })}
                    placeholder="https://.../resume.pdf"
                    className="flex-1 px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerTarget('resume')}
                    className="px-3 py-2 text-sm font-medium bg-surface border border-border rounded-lg hover:bg-border text-text flex items-center gap-1.5"
                  >
                    <FileText className="w-4 h-4" />
                    Select PDF
                  </button>
                </div>
                <p className="text-[11px] text-text-muted mt-1">
                  Attached to the &quot;Download CV&quot; buttons across the portfolio.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'social' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-text flex items-center gap-2">
                    <Globe className="w-4 h-4 text-primary" />
                    Social Network Profiles
                  </h3>
                  <p className="text-xs text-text-muted mt-0.5">
                    Visible in the header, footer, and contact sections.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddSocial}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-surface border border-border hover:bg-border text-text transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Network
                </button>
              </div>

              {(!formData.socialLinks || formData.socialLinks.length === 0) ? (
                <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
                  <p className="text-xs text-text-muted">No social links added yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {formData.socialLinks.map((link, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-background border border-border rounded-lg">
                      <div className="w-1/4">
                        <input
                          type="text"
                          value={link.platform}
                          onChange={(e) => handleUpdateSocial(idx, 'platform', e.target.value)}
                          placeholder="Platform (e.g. GitHub)"
                          className="w-full px-2.5 py-1.5 text-xs bg-surface border border-border rounded text-text focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                      </div>
                      <div className="flex-1">
                        <input
                          type="url"
                          value={link.url}
                          onChange={(e) => handleUpdateSocial(idx, 'url', e.target.value)}
                          placeholder="https://..."
                          className="w-full px-2.5 py-1.5 text-xs bg-surface border border-border rounded text-text focus:outline-none focus:ring-1 focus:ring-primary font-mono"
                        />
                      </div>
                      <div className="w-1/4">
                        <input
                          type="text"
                          value={link.label || ''}
                          onChange={(e) => handleUpdateSocial(idx, 'label', e.target.value)}
                          placeholder="Display Label"
                          className="w-full px-2.5 py-1.5 text-xs bg-surface border border-border rounded text-text focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSocial(idx)}
                        className="p-1.5 text-text-muted hover:text-rose-500 rounded hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end pt-4 border-t border-border">
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-primary hover:bg-primary/90 text-white shadow-sm transition-all disabled:opacity-60"
            >
              {saveMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save Settings
            </button>
          </div>
        </form>
      )}

      {/* Media Picker Modal for Logo / Favicon / Resume */}
      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onSelect={(asset) => {
          if (pickerTarget === 'logo') {
            setFormData({ ...formData, logoUrl: asset.cloudinaryUrl });
          } else if (pickerTarget === 'favicon') {
            setFormData({ ...formData, faviconUrl: asset.cloudinaryUrl });
          } else if (pickerTarget === 'resume') {
            setFormData({ ...formData, resumeUrl: asset.cloudinaryUrl });
          }
          setPickerTarget(null);
        }}
        title={
          pickerTarget === 'logo'
            ? 'Select Site Logo'
            : pickerTarget === 'favicon'
            ? 'Select Favicon'
            : 'Select Resume Document'
        }
      />
    </div>
  );
};
