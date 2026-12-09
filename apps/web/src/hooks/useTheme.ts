import { useEffect } from 'react';
import type { ThemeSettings } from '@portfolio/types';

export function useTheme(theme: ThemeSettings | null | undefined) {
  useEffect(() => {
    if (!theme) return;

    const root = document.documentElement;

    // Apply primary colors if present
    if (theme.primaryColor) {
      root.style.setProperty('--brand-primary', theme.primaryColor);
    }
    if (theme.primaryDarkColor) {
      root.style.setProperty('--brand-primary-dark', theme.primaryDarkColor);
    }
    if (theme.accentColor) {
      root.style.setProperty('--brand-accent', theme.accentColor);
    }
    if (theme.highlightColor) {
      root.style.setProperty('--brand-highlight', theme.highlightColor);
    }

    // Apply light palette
    if (theme.lightBg) {
      root.style.setProperty('--light-background', theme.lightBg);
    }
    if (theme.lightSurface) {
      root.style.setProperty('--light-surface', theme.lightSurface);
    }
    if (theme.lightText) {
      root.style.setProperty('--light-text', theme.lightText);
    }
    if (theme.lightBorder) {
      root.style.setProperty('--light-border', theme.lightBorder);
    }

    // Apply dark palette
    if (theme.darkBg) {
      root.style.setProperty('--dark-background', theme.darkBg);
    }
    if (theme.darkSurface) {
      root.style.setProperty('--dark-surface', theme.darkSurface);
    }
    if (theme.darkText) {
      root.style.setProperty('--dark-text', theme.darkText);
    }
    if (theme.darkBorder) {
      root.style.setProperty('--dark-border', theme.darkBorder);
    }

    // Apply radius if configured
    if (theme.borderRadius) {
      root.style.setProperty('--radius-md', theme.borderRadius);
    }
  }, [theme]);
}
