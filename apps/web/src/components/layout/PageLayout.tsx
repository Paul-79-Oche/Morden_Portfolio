import React from 'react';
import { useBootstrap } from '../../hooks/useBootstrap';
import { useTheme } from '../../hooks/useTheme';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { Spinner } from '../ui/Spinner';
import { SeoHead } from '../seo/SeoHead';

export interface PageLayoutProps {
  children: React.ReactNode;
  seoTitle?: string;
  seoDescription?: string;
  seoImage?: string;
  seoType?: 'website' | 'article';
}

export const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  seoTitle,
  seoDescription,
  seoImage,
  seoType = 'website',
}) => {
  const { data: bootstrap, isLoading, isError } = useBootstrap();

  // Apply theme tokens dynamically from CMS ThemeSettings
  useTheme(bootstrap?.theme);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Spinner size="lg" />
        <p className="mt-4 text-body-sm text-text-muted">Loading portfolio...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center">
        <h1 className="text-h3 font-display text-text-base mb-2">Unable to load site configuration</h1>
        <p className="text-body text-text-muted max-w-md mb-6">
          Could not connect to the CMS API. Please ensure the API server is running on port 4000.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-primary text-white rounded-md text-body-sm font-medium hover:bg-primary-dark"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-text-base">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        image={seoImage}
        type={seoType}
      />
      <SiteHeader
        siteSettings={bootstrap?.siteSettings || null}
        headerMenu={bootstrap?.menus.header || null}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter
        siteSettings={bootstrap?.siteSettings || null}
        profile={bootstrap?.profile || null}
        footerMenu={bootstrap?.menus.footer || null}
      />
    </div>
  );
};
