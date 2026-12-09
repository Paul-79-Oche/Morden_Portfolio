import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Linkedin, Twitter, Mail, Globe } from 'lucide-react';
import type { SiteSettings, SiteProfile, Menu } from '@portfolio/types';

export interface SiteFooterProps {
  siteSettings: SiteSettings | null;
  profile: SiteProfile | null;
  footerMenu: Menu | null;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ siteSettings, profile, footerMenu }) => {
  const currentYear = new Date().getFullYear();
  const brandName = siteSettings?.siteName || profile?.fullName || 'Paul Augustine Owoicho';
  const tagline = siteSettings?.tagline || profile?.professionalTitle || 'Software Engineer & Builder';
  const footerText = siteSettings?.footerText || `© ${currentYear} ${brandName}. All rights reserved.`;

  const renderSocialIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes('github')) return <Github className="w-5 h-5" />;
    if (p.includes('linkedin')) return <Linkedin className="w-5 h-5" />;
    if (p.includes('twitter') || p.includes('x')) return <Twitter className="w-5 h-5" />;
    if (p.includes('mail') || p.includes('email')) return <Mail className="w-5 h-5" />;
    return <Globe className="w-5 h-5" />;
  };

  return (
    <footer className="border-t border-border bg-surface mt-20 transition-colors">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* Brand & Bio */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-h4 text-text-base">{brandName}</h3>
            <p className="text-body-sm text-text-muted max-w-sm">{tagline}</p>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="text-caption font-semibold uppercase tracking-wider text-text-muted mb-4">
              Navigation
            </h4>
            <ul className="space-y-2">
              {footerMenu?.items && footerMenu.items.length > 0 ? (
                footerMenu.items.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={item.url || '/'}
                      className="text-body-sm text-text-muted hover:text-primary transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))
              ) : (
                <>
                  <li>
                    <Link to="/" className="text-body-sm text-text-muted hover:text-primary transition-colors">
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link to="/projects" className="text-body-sm text-text-muted hover:text-primary transition-colors">
                      Projects
                    </Link>
                  </li>
                  <li>
                    <Link to="/blog" className="text-body-sm text-text-muted hover:text-primary transition-colors">
                      Blog
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Social Profiles */}
          <div>
            <h4 className="text-caption font-semibold uppercase tracking-wider text-text-muted mb-4">
              Connect
            </h4>
            <div className="flex flex-wrap gap-3">
              {siteSettings?.socialLinks && siteSettings.socialLinks.length > 0 ? (
                siteSettings.socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-md bg-background border border-border text-text-muted hover:text-primary hover:border-primary/40 transition-colors"
                    title={social.platform}
                  >
                    {renderSocialIcon(social.platform)}
                  </a>
                ))
              ) : (
                <p className="text-caption text-text-muted">No social links configured yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between text-caption text-text-muted gap-4">
          <p>{footerText}</p>
          <p className="text-caption text-text-muted">
            Crafted with precision for Paul Augustine Owoicho
          </p>
        </div>
      </div>
    </footer>
  );
};
