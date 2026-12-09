import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { SiteProfile, ApiResponse } from '@portfolio/types';
import { MediaPickerModal } from '../components/media/MediaPickerModal';
import {
  User,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  FileText,
  Mail,
  MapPin,
  Phone,
  Briefcase,
  Sparkles,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const queryClient = useQueryClient();
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'profile' | 'resume' | null>(null);

  const [formData, setFormData] = useState<Partial<SiteProfile>>({
    fullName: 'Paul Augustine Owoicho',
    professionalTitle: 'Senior Software Engineer',
    shortBio: '',
    longBio: '',
    profileImage: '',
    location: 'Lagos, Nigeria',
    email: 'paul@example.com',
    phone: '',
    availabilityStatus: 'Available for select opportunities',
    resumeUrl: '',
    primaryCtaLabel: 'Explore Projects',
    primaryCtaUrl: '#projects',
    secondaryCtaLabel: 'Contact Me',
    secondaryCtaUrl: '#contact',
  });

  const { data: profile, isLoading } = useQuery({
    queryKey: ['settings-profile'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<SiteProfile>>('/settings/profile');
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || 'Paul Augustine Owoicho',
        professionalTitle: profile.professionalTitle || 'Senior Software Engineer',
        shortBio: profile.shortBio || '',
        longBio: profile.longBio || '',
        profileImage: profile.profileImage || '',
        location: profile.location || 'Lagos, Nigeria',
        email: profile.email || 'paul@example.com',
        phone: profile.phone || '',
        availabilityStatus: profile.availabilityStatus || 'Available for select opportunities',
        resumeUrl: profile.resumeUrl || '',
        primaryCtaLabel: profile.primaryCtaLabel || 'Explore Projects',
        primaryCtaUrl: profile.primaryCtaUrl || '#projects',
        secondaryCtaLabel: profile.secondaryCtaLabel || 'Contact Me',
        secondaryCtaUrl: profile.secondaryCtaUrl || '#contact',
      });
    }
  }, [profile]);

  const saveMutation = useMutation({
    mutationFn: async (payload: Partial<SiteProfile>) => {
      const { data } = await api.put<ApiResponse<SiteProfile>>('/settings/profile', payload);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings-profile'] });
      setStatusMessage({ type: 'success', text: 'Brand identity profile saved successfully!' });
      setTimeout(() => setStatusMessage(null), 3500);
    },
    onError: (err: any) => {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to update profile' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text flex items-center gap-2">
            <User className="w-6 h-6 text-primary" />
            Brand Profile & Biography
          </h1>
          <p className="text-text-muted text-sm mt-1">
            Maintain authoritative biographical details, positioning statements, and calls to action for Paul Augustine Owoicho.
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
          Save Profile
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

      {isLoading ? (
        <div className="py-12 flex justify-center items-center text-text-muted">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Loading profile...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-xl p-6 shadow-sm space-y-6">
          {/* Identity Section */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Avatar / Portrait Column */}
            <div className="md:col-span-4 flex flex-col items-center p-5 bg-background border border-border rounded-xl">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-surface border-2 border-primary/20 flex items-center justify-center relative mb-4">
                {formData.profileImage ? (
                  <img
                    src={formData.profileImage}
                    alt={formData.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-16 h-16 text-text-muted opacity-40" />
                )}
              </div>
              <button
                type="button"
                onClick={() => setPickerTarget('profile')}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-surface border border-border hover:bg-border text-text transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Change Portrait
              </button>
              {formData.profileImage && (
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, profileImage: '' })}
                  className="mt-2 text-[11px] text-text-muted hover:text-rose-500 transition-colors"
                >
                  Remove Portrait
                </button>
              )}
            </div>

            {/* Basic Info Column */}
            <div className="md:col-span-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName || ''}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                    Professional Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.professionalTitle || ''}
                    onChange={(e) => setFormData({ ...formData, professionalTitle: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-primary" />
                    Location
                  </label>
                  <input
                    type="text"
                    value={formData.location || ''}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-primary" />
                    Availability Status
                  </label>
                  <input
                    type="text"
                    value={formData.availabilityStatus || ''}
                    onChange={(e) => setFormData({ ...formData, availabilityStatus: e.target.value })}
                    placeholder="e.g. Open to select projects"
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-primary" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-primary" />
                    Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Biographies Section */}
          <div className="space-y-4 pt-4 border-t border-border">
            <div>
              <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                Short Bio / Hero Eyebrow
              </label>
              <textarea
                rows={2}
                value={formData.shortBio || ''}
                onChange={(e) => setFormData({ ...formData, shortBio: e.target.value })}
                placeholder="A concise 1-2 sentence statement summarizing your focus and engineering level."
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                Long Biography / About Me Story
              </label>
              <textarea
                rows={5}
                value={formData.longBio || ''}
                onChange={(e) => setFormData({ ...formData, longBio: e.target.value })}
                placeholder="Detailed narrative describing your professional background, philosophies, and architectural strengths."
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {/* Calls to Action */}
          <div className="space-y-4 pt-4 border-t border-border">
            <h3 className="text-sm font-semibold text-text flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-primary" />
              Call to Action Buttons
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-3 p-4 bg-background border border-border rounded-xl">
                <span className="text-xs font-semibold text-primary uppercase">Primary CTA Button</span>
                <div>
                  <label className="block text-[11px] text-text-muted mb-1">Button Label</label>
                  <input
                    type="text"
                    value={formData.primaryCtaLabel || ''}
                    onChange={(e) => setFormData({ ...formData, primaryCtaLabel: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-surface border border-border rounded text-text"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-text-muted mb-1">Destination Target</label>
                  <input
                    type="text"
                    value={formData.primaryCtaUrl || ''}
                    onChange={(e) => setFormData({ ...formData, primaryCtaUrl: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-surface border border-border rounded text-text font-mono"
                  />
                </div>
              </div>

              <div className="space-y-3 p-4 bg-background border border-border rounded-xl">
                <span className="text-xs font-semibold text-accent uppercase">Secondary CTA Button</span>
                <div>
                  <label className="block text-[11px] text-text-muted mb-1">Button Label</label>
                  <input
                    type="text"
                    value={formData.secondaryCtaLabel || ''}
                    onChange={(e) => setFormData({ ...formData, secondaryCtaLabel: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-surface border border-border rounded text-text"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-text-muted mb-1">Destination Target</label>
                  <input
                    type="text"
                    value={formData.secondaryCtaUrl || ''}
                    onChange={(e) => setFormData({ ...formData, secondaryCtaUrl: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-surface border border-border rounded text-text font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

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
              Save Profile
            </button>
          </div>
        </form>
      )}

      {/* Media Picker Modal */}
      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onSelect={(asset) => {
          if (pickerTarget === 'profile') {
            setFormData({ ...formData, profileImage: asset.cloudinaryUrl });
          } else if (pickerTarget === 'resume') {
            setFormData({ ...formData, resumeUrl: asset.cloudinaryUrl });
          }
          setPickerTarget(null);
        }}
        title={pickerTarget === 'profile' ? 'Select Profile Portrait' : 'Select Resume Document'}
      />
    </div>
  );
};
