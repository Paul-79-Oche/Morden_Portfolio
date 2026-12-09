import React from 'react';
import { Link } from 'react-router-dom';
import { PageLayout } from '../components/layout/PageLayout';
import { Button } from '../components/ui/Button';
import { Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <PageLayout seoTitle="404 — Page Not Found">
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <span className="text-display font-display font-bold text-primary mb-2">
          404
        </span>
        <h1 className="text-h2 font-display font-semibold text-text-base mb-4">
          Page Not Found
        </h1>
        <p className="text-body text-text-muted max-w-md mb-8">
          The page you requested could not be found. It may have been moved, renamed, or never existed.
        </p>
        <Link to="/">
          <Button size="lg">
            <Home className="w-4 h-4 mr-2" /> Return to Homepage
          </Button>
        </Link>
      </div>
    </PageLayout>
  );
};

