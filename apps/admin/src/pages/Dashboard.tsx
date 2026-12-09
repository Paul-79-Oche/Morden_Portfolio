import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';
import {
  FileText,
  Briefcase,
  BookOpen,
  Mail,
  PlusCircle,
  Palette,
  ExternalLink,
  ShieldCheck,
  Database,
  ArrowUpRight,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const stats = [
    { label: 'Published Pages', value: '4', change: 'Live on site', icon: FileText, to: '/pages' },
    { label: 'Active Projects', value: '0', change: 'Ready for entries', icon: Briefcase, to: '/projects' },
    { label: 'Blog Posts', value: '0', change: 'Drafts or published', icon: BookOpen, to: '/blog' },
    { label: 'Inquiries', value: '0', change: 'New messages', icon: Mail, to: '/settings' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 md:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-3">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Administrative Console Active</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-text-base">
              Welcome back, {user?.name || 'Paul'}
            </h1>
            <p className="mt-1 text-sm text-text-muted">
              Manage your professional technology brand, content models, and public portfolio.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/theme"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-2.5 text-xs font-semibold text-text-base hover:border-border-strong hover:bg-surface transition-all shadow-xs"
            >
              <Palette className="h-4 w-4 text-highlight" />
              <span>Theme Editor</span>
            </Link>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-primary-dark transition-all"
            >
              <PlusCircle className="h-4 w-4" />
              <span>New Project</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Summary Stat Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="group relative flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-xs transition-all hover:border-primary/50 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  {stat.label}
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-elevated text-text-muted group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-bold text-text-base tracking-tight">{stat.value}</div>
                <div className="mt-1 text-xs text-text-muted flex items-center justify-between">
                  <span>{stat.change}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Access & System Info */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Quick Launch Cards */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-surface p-6 shadow-xs">
          <h2 className="text-base font-bold text-text-base">CMS Quick Launch</h2>
          <p className="text-xs text-text-muted mt-0.5">Direct shortcuts to frequent content management tasks</p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              to="/pages"
              className="flex items-start gap-3 rounded-xl border border-border/80 bg-surface-elevated p-4 hover:border-border-strong hover:bg-surface transition-all"
            >
              <div className="rounded-lg bg-primary/10 p-2 text-primary">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-text-base">Pages & Builder</h3>
                <p className="text-[11px] text-text-muted mt-0.5">Manage homepage and structured content blocks</p>
              </div>
            </Link>

            <Link
              to="/media"
              className="flex items-start gap-3 rounded-xl border border-border/80 bg-surface-elevated p-4 hover:border-border-strong hover:bg-surface transition-all"
            >
              <div className="rounded-lg bg-highlight/10 p-2 text-highlight">
                <Briefcase className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-text-base">Media Library</h3>
                <p className="text-[11px] text-text-muted mt-0.5">Upload images, documents, and media assets</p>
              </div>
            </Link>

            <Link
              to="/settings"
              className="flex items-start gap-3 rounded-xl border border-border/80 bg-surface-elevated p-4 hover:border-border-strong hover:bg-surface transition-all"
            >
              <div className="rounded-lg bg-accent/10 p-2 text-accent">
                <Palette className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-text-base">Brand & Profile</h3>
                <p className="text-[11px] text-text-muted mt-0.5">Update bio, availability status, and social links</p>
              </div>
            </Link>

            <Link
              to="/seo"
              className="flex items-start gap-3 rounded-xl border border-border/80 bg-surface-elevated p-4 hover:border-border-strong hover:bg-surface transition-all"
            >
              <div className="rounded-lg bg-primary/10 p-2 text-primary">
                <ExternalLink className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-text-base">Global SEO</h3>
                <p className="text-[11px] text-text-muted mt-0.5">Configure meta tags, open graph, and sitemaps</p>
              </div>
            </Link>
          </div>
        </div>

        {/* System & Architecture Info */}
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-text-base">System Foundation</h2>
            <p className="text-xs text-text-muted mt-0.5">Core infrastructure status</p>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-surface-elevated p-3 border border-border/60">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
                  <span className="text-xs font-semibold text-text-base">Fastify API</span>
                </div>
                <span className="font-mono text-xs text-text-muted">Online</span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-surface-elevated p-3 border border-border/60">
                <div className="flex items-center gap-2.5">
                  <Database className="h-4 w-4 text-primary" />
                  <span className="text-xs font-semibold text-text-base">Neon PostgreSQL</span>
                </div>
                <span className="font-mono text-xs text-text-muted">Connected</span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-surface-elevated p-3 border border-border/60">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-highlight" />
                  <span className="text-xs font-semibold text-text-base">Session Auth</span>
                </div>
                <span className="font-mono text-xs text-text-muted">Active (HttpOnly)</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border/80 text-[11px] text-text-muted flex items-center justify-between">
            <span>Portfolio Brand</span>
            <span className="font-semibold text-text-base">Paul Augustine Owoicho</span>
          </div>
        </div>
      </div>
    </div>
  );
};

