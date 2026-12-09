import React from 'react';
import { useBootstrap } from '../../hooks/useBootstrap';
import { Github, Linkedin, Twitter, Mail } from 'lucide-react';

export const AuthorSignature: React.FC = () => {
  const { data: bootstrap } = useBootstrap();
  const profile = bootstrap?.profile;
  const siteSettings = bootstrap?.siteSettings;

  const name = profile?.fullName || 'Paul Augustine Owoicho';
  const title = profile?.professionalTitle || 'Software Engineer & Solutions Architect';
  const bio =
    profile?.shortBio ||
    'Software engineer focused on distributed systems, modern web architecture, and clean user experiences.';

  const renderSocialIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes('github')) return <Github className="w-4 h-4" />;
    if (p.includes('linkedin')) return <Linkedin className="w-4 h-4" />;
    if (p.includes('twitter') || p.includes('x')) return <Twitter className="w-4 h-4" />;
    if (p.includes('mail') || p.includes('email')) return <Mail className="w-4 h-4" />;
    return null;
  };

  return (
    <div className="my-12 p-6 md:p-8 rounded-xl bg-surface border border-border shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-6">
      {profile?.profileImage ? (
        <img
          src={profile.profileImage}
          alt={name}
          className="w-16 h-16 rounded-full object-cover border-2 border-primary/20 shrink-0"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary/20 text-primary flex items-center justify-center font-display font-bold text-h4 shrink-0">
          {name.slice(0, 2).toUpperCase()}
        </div>
      )}

      <div className="flex-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
          <div>
            <h4 className="text-h4 font-display font-semibold text-text-base">{name}</h4>
            <p className="text-caption text-primary font-medium">{title}</p>
          </div>

          <div className="flex items-center gap-2">
            {siteSettings?.socialLinks?.map((social, i) => {
              const icon = renderSocialIcon(social.platform);
              if (!icon) return null;
              return (
                <a
                  key={i}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="p-1.5 rounded text-text-muted hover:text-primary transition-colors"
                  title={social.platform}
                >
                  {icon}
                </a>
              );
            })}
          </div>
        </div>

        <p className="text-body-sm text-text-muted leading-relaxed">{bio}</p>
      </div>
    </div>
  );
};

