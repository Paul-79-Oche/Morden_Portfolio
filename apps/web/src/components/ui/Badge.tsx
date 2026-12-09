import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'accent' | 'outline';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  className = '',
}) => {
  const base = 'inline-flex items-center px-2.5 py-0.5 rounded-pill text-caption font-medium tracking-wide';

  const variants = {
    default: 'bg-surface border border-border text-text-muted',
    primary: 'bg-primary/10 text-primary border border-primary/20',
    accent: 'bg-accent/10 text-accent border border-accent/20',
    outline: 'border border-border text-text-muted',
  };

  return <span className={`${base} ${variants[variant]} ${className}`}>{children}</span>;
};

