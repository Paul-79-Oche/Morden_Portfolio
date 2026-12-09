import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Layers,
  Wrench,
  History,
  GraduationCap,
  Award,
  Quote,
  BookOpen,
  Image,
  Menu as MenuIcon,
  Tags,
  Settings,
  Palette,
  UserCheck,
  Globe,
  Activity,
  X,
  Sparkles,
  Mail,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.ElementType;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    group: 'Overview',
    items: [
      { label: 'Dashboard', to: '/', icon: LayoutDashboard },
      { label: 'Inquiries', to: '/messages', icon: Mail },
    ],
  },
  {
    group: 'Content',
    items: [
      { label: 'Pages', to: '/pages', icon: FileText },
      { label: 'Projects', to: '/projects', icon: Briefcase },
      { label: 'Services', to: '/services', icon: Layers },
      { label: 'Skills', to: '/skills', icon: Wrench },
      { label: 'Experience', to: '/experience', icon: History },
      { label: 'Education', to: '/education', icon: GraduationCap },
      { label: 'Certifications', to: '/certifications', icon: Award },
      { label: 'Testimonials', to: '/testimonials', icon: Quote },
      { label: 'Blog Posts', to: '/blog', icon: BookOpen },
    ],
  },
  {
    group: 'Assets & Structure',
    items: [
      { label: 'Media Library', to: '/media', icon: Image },
      { label: 'Menus', to: '/menus', icon: MenuIcon },
      { label: 'Categories & Tags', to: '/categories', icon: Tags },
    ],
  },
  {
    group: 'Settings',
    items: [
      { label: 'Site Settings', to: '/settings', icon: Settings },
      { label: 'Theme Editor', to: '/theme', icon: Palette },
      { label: 'Profile Information', to: '/profile', icon: UserCheck },
      { label: 'SEO & Metadata', to: '/seo', icon: Globe },
      { label: 'Audit Logs', to: '/logs', icon: Activity },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onMobileClose }) => {
  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden transition-opacity"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-surface transition-transform duration-300 md:static md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-border px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-md">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-text-base">Paul Augustine Owoicho</span>
              <span className="text-[11px] font-medium text-text-muted">Portfolio CMS</span>
            </div>
          </div>
          <button
            onClick={onMobileClose}
            className="rounded-lg p-1.5 text-text-muted hover:bg-surface-elevated hover:text-text-base md:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Navigation Groups */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 scrollbar-thin">
          {navGroups.map((group) => (
            <div key={group.group}>
              <h3 className="px-3 text-[11px] font-bold uppercase tracking-wider text-text-muted/80">
                {group.group}
              </h3>
              <div className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={onMobileClose}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                          isActive
                            ? 'bg-primary/10 text-primary font-semibold shadow-xs'
                            : 'text-text-muted hover:bg-surface-elevated hover:text-text-base'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Identity */}
        <div className="border-t border-border p-4">
          <div className="rounded-xl bg-surface-elevated p-3 border border-border/60">
            <div className="flex items-center justify-between text-[11px] text-text-muted">
              <span>CMS Engine</span>
              <span className="font-mono font-semibold text-primary">v1.0.0</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

