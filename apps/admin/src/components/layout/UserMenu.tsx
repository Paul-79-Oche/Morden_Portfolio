import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { LogOut, User, Shield, ChevronDown, Check } from 'lucide-react';

export const UserMenu: React.FC = () => {
  const { user, logout, isLoggingOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'PA';

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-surface-elevated transition-colors border border-transparent hover:border-border text-left focus:outline-none focus:ring-2 focus:ring-primary/40"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="User navigation menu"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white shadow-sm">
          {initials}
        </div>
        <div className="hidden md:flex flex-col text-xs leading-tight">
          <span className="font-semibold text-text-base truncate max-w-[120px]">{user?.name || 'Administrator'}</span>
          <span className="text-text-muted capitalize text-[11px]">{user?.role || 'Admin'}</span>
        </div>
        <ChevronDown className="h-4 w-4 text-text-muted hidden md:block" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-xl border border-border bg-surface p-2 shadow-xl z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="border-b border-border/80 px-3 py-2.5 mb-1">
            <p className="text-sm font-semibold text-text-base truncate">{user?.name}</p>
            <p className="text-xs text-text-muted truncate mt-0.5">{user?.email}</p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
              <Shield className="h-3 w-3" />
              <span>{user?.role?.toUpperCase()}</span>
            </div>
          </div>

          <div className="py-1">
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-error hover:bg-error/10 transition-colors disabled:opacity-50 text-left"
            >
              <LogOut className="h-4 w-4" />
              <span>{isLoggingOut ? 'Logging out...' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

