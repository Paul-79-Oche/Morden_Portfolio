import React, { useState } from 'react';
import { Twitter, Linkedin, Link as LinkIcon, Check } from 'lucide-react';

export interface SocialShareProps {
  title: string;
  url?: string;
}

export const SocialShare: React.FC<SocialShareProps> = ({ title, url }) => {
  const [copied, setCopied] = useState(false);
  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    title
  )}&url=${encodeURIComponent(shareUrl)}`;

  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    shareUrl
  )}`;

  return (
    <div className="flex items-center gap-2">
      <span className="text-caption font-semibold uppercase tracking-wider text-text-muted mr-1">
        Share:
      </span>

      <a
        href={twitterUrl}
        target="_blank"
        rel="noreferrer noopener"
        className="p-2 rounded-md bg-surface border border-border text-text-muted hover:text-[#1DA1F2] hover:border-[#1DA1F2]/40 transition-colors"
        title="Share on X / Twitter"
      >
        <Twitter className="w-4 h-4" />
      </a>

      <a
        href={linkedinUrl}
        target="_blank"
        rel="noreferrer noopener"
        className="p-2 rounded-md bg-surface border border-border text-text-muted hover:text-[#0A66C2] hover:border-[#0A66C2]/40 transition-colors"
        title="Share on LinkedIn"
      >
        <Linkedin className="w-4 h-4" />
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="p-2 rounded-md bg-surface border border-border text-text-muted hover:text-primary hover:border-primary/40 transition-colors relative"
        title="Copy article link"
      >
        {copied ? <Check className="w-4 h-4 text-success" /> : <LinkIcon className="w-4 h-4" />}
        {copied && (
          <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded text-[11px] bg-primary text-white font-medium whitespace-nowrap shadow-sm">
            Copied!
          </span>
        )}
      </button>
    </div>
  );
};

