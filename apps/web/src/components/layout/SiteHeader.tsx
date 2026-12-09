import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu as MenuIcon, X } from 'lucide-react';
import type { SiteSettings, Menu } from '@portfolio/types';
import { Button } from '../ui/Button';

export interface SiteHeaderProps {
  siteSettings: SiteSettings | null;
  headerMenu: Menu | null;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({ siteSettings, headerMenu }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const brandName = siteSettings?.siteName || 'Paul Augustine Owoicho';
  const menuItems = headerMenu?.items || [];

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-background/80 border-b border-border transition-colors">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand / Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <span className="font-display font-bold text-h4 tracking-tight text-text-base group-hover:text-primary transition-colors">
            {brandName}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {menuItems.map((item) => {
            const isExternal = item.url?.startsWith('http') || item.url?.startsWith('//');
            const isActive = location.pathname === item.url;

            if (isExternal) {
              return (
                <a
                  key={item.id}
                  href={item.url || '#'}
                  target={item.target || '_blank'}
                  rel="noreferrer"
                  className="text-body-sm font-medium text-text-muted hover:text-text-base transition-colors"
                >
                  {item.label}
                </a>
              );
            }

            return (
              <Link
                key={item.id}
                to={item.url || '/'}
                className={`text-body-sm font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-text-muted hover:text-text-base'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* CTA & Mobile Toggle */}
        <div className="flex items-center gap-4">
          <Link to="/contact" className="hidden sm:inline-flex">
            <Button size="sm">Get in Touch</Button>
          </Link>

          <button
            type="button"
            className="md:hidden p-2 rounded-md text-text-muted hover:text-text-base hover:bg-surface focus:outline-none"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-surface px-4 py-6 space-y-4">
          <nav className="flex flex-col gap-3">
            {menuItems.map((item) => {
              const isExternal = item.url?.startsWith('http') || item.url?.startsWith('//');
              if (isExternal) {
                return (
                  <a
                    key={item.id}
                    href={item.url || '#'}
                    target={item.target || '_blank'}
                    rel="noreferrer"
                    className="text-body font-medium text-text-muted hover:text-text-base py-1"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                );
              }
              return (
                <Link
                  key={item.id}
                  to={item.url || '/'}
                  className="text-body font-medium text-text-muted hover:text-text-base py-1"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="pt-4 border-t border-border">
            <Link to="/contact" onClick={() => setMobileMenuOpen(false)}>
              <Button className="w-full">Get in Touch</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

