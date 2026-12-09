import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const routeLabels: Record<string, string> = {
  pages: 'Pages',
  projects: 'Projects',
  services: 'Services',
  skills: 'Skills',
  experience: 'Experience',
  education: 'Education',
  certifications: 'Certifications',
  testimonials: 'Testimonials',
  blog: 'Blog',
  media: 'Media Library',
  menus: 'Navigation Menus',
  categories: 'Categories & Tags',
  settings: 'Site Settings',
  theme: 'Theme Editor',
  profile: 'Profile',
  seo: 'SEO Settings',
  logs: 'Audit Logs',
};

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  return (
    <nav aria-label="Breadcrumb" className="flex items-center text-sm font-medium text-text-muted">
      <ol className="flex items-center gap-1.5">
        <li>
          <Link
            to="/"
            className="flex items-center gap-1 hover:text-text-base transition-colors"
            title="Dashboard Overview"
          >
            <Home className="h-4 w-4" />
            <span className="sr-only">Dashboard</span>
          </Link>
        </li>

        {pathnames.map((segment, index) => {
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;
          const isLast = index === pathnames.length - 1;
          const label = routeLabels[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);

          return (
            <React.Fragment key={to}>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5 text-text-muted/60" />
              </li>
              <li>
                {isLast ? (
                  <span className="text-text-base font-semibold" aria-current="page">
                    {label}
                  </span>
                ) : (
                  <Link to={to} className="hover:text-text-base transition-colors">
                    {label}
                  </Link>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};

