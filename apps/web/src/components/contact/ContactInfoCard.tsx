import React, { useState } from 'react';
import { useBootstrap } from '../../hooks/useBootstrap';
import { Mail, MapPin, Clock, Copy, Check, ExternalLink, Github, Linkedin, Twitter, Sparkles } from 'lucide-react';
import { Badge } from '../ui/Badge';

export const ContactInfoCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { data: bootstrap } = useBootstrap();
  const profile = bootstrap?.profile;
  const siteSettings = bootstrap?.siteSettings;

  const [copied, setCopied] = useState(false);
  const email = profile?.email || 'paul@example.com';
  const location = profile?.location || 'Lagos, Nigeria (UTC+1)';
  const availability = profile?.availabilityStatus || 'Available for new opportunities';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const renderSocialIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes('github')) return <Github className="w-5 h-5" />;
    if (p.includes('linkedin')) return <Linkedin className="w-5 h-5" />;
    if (p.includes('twitter') || p.includes('x')) return <Twitter className="w-5 h-5" />;
    return <ExternalLink className="w-5 h-5" />;
  };

  return (
    <div className={`p-6 md:p-8 rounded-xl bg-surface border border-border shadow-sm space-y-6 ${className}`}>
      {/* Availability Header */}
      <div>
        <Badge variant="primary" className="mb-3">
          <Sparkles className="w-3.5 h-3.5 mr-1" />
          {availability}
        </Badge>
        <h3 className="text-h3 font-display font-semibold text-text-base">
          Let’s discuss your next project
        </h3>
        <p className="text-body-sm text-text-muted mt-2 leading-relaxed">
          Have an upcoming technical challenge, engineering role, or architecture review? Feel free to reach out via the form or through the channels below.
        </p>
      </div>

      {/* Info Items */}
      <div className="space-y-4 pt-4 border-t border-border">
        {/* Email */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <span className="text-caption text-text-muted block">Direct Email</span>
              <a
                href={`mailto:${email}`}
                className="text-body-sm font-medium text-text-base hover:text-primary transition-colors"
              >
                {email}
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="p-2 rounded-md border border-border text-text-muted hover:text-primary hover:border-primary/40 transition-colors"
            title="Copy email address"
          >
            {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        {/* Location */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-surface border border-border text-text-muted">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <span className="text-caption text-text-muted block">Location / Timezone</span>
            <span className="text-body-sm font-medium text-text-base">{location}</span>
          </div>
        </div>

        {/* Response Guarantee */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-surface border border-border text-text-muted">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-caption text-text-muted block">Response Commitment</span>
            <span className="text-body-sm font-medium text-text-base">
              Typically replies within 24–48 hours
            </span>
          </div>
        </div>
      </div>

      {/* Social Connections */}
      {siteSettings?.socialLinks && siteSettings.socialLinks.length > 0 && (
        <div className="pt-4 border-t border-border">
          <span className="text-caption font-semibold uppercase tracking-wider text-text-muted block mb-3">
            Other Channels
          </span>
          <div className="flex flex-wrap gap-2">
            {siteSettings.socialLinks.map((social, idx) => (
              <a
                key={idx}
                href={social.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background border border-border text-body-sm text-text-muted hover:text-primary hover:border-primary/40 transition-colors"
              >
                {renderSocialIcon(social.platform)}
                <span className="capitalize">{social.label || social.platform}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

