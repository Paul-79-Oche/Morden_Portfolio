import React from 'react';
import { Breadcrumbs } from '../ui/Breadcrumbs';
import { UserMenu } from './UserMenu';
import { useTheme } from '../../context/ThemeContext';
import { Menu, Sun, Moon, ExternalLink } from 'lucide-react';

interface HeaderProps {
  onMobileMenuToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMobileMenuToggle }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-surface/90 px-4 md:px-8 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileMenuToggle}
          className="rounded-lg p-2 text-text-muted hover:bg-surface-elevated hover:text-text-base md:hidden focus:outline-none focus:ring-2 focus:ring-primary/40"
          aria-label="Toggle navigation drawer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Breadcrumbs />
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        {/* Quick link to future public site */}
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-muted hover:border-border-strong hover:text-text-base transition-colors shadow-sm"
          title="Open public portfolio preview"
        >
          <span>View Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>

        {/* Theme Mode Switcher */}
        <button
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-text-muted hover:border-border-strong hover:text-text-base hover:bg-surface-elevated transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          aria-label="Toggle theme mode"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-highlight transition-transform hover:rotate-45" />
          ) : (
            <Moon className="h-4 w-4 text-primary transition-transform hover:-rotate-12" />
          )}
        </button>

        {/* User Menu */}
        <UserMenu />
      </div>
    </header>
  );
};

