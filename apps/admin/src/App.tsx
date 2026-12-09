import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AdminLayout } from './components/layout/AdminLayout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { ProjectsPage } from './pages/ProjectsPage';
import { SkillsPage } from './pages/SkillsPage';
import { ServicesPage } from './pages/ServicesPage';
import { ExperiencePage } from './pages/ExperiencePage';
import { EducationPage } from './pages/EducationPage';
import { CertificationsPage } from './pages/CertificationsPage';
import { TestimonialsPage } from './pages/TestimonialsPage';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { PagesListPage } from './pages/PagesListPage';
import { PageBuilderPage } from './pages/PageBuilderPage';
import { MediaLibraryPage } from './pages/MediaLibraryPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { MenusPage } from './pages/MenusPage';
import { SettingsPage } from './pages/SettingsPage';
import { ThemeEditorPage } from './pages/ThemeEditorPage';
import { ProfilePage } from './pages/ProfilePage';
import { SeoPage } from './pages/SeoPage';
import { BlogPostsPage } from './pages/BlogPostsPage';
import { BlogPostEditorPage } from './pages/BlogPostEditorPage';
import { BlogTaxonomyPage } from './pages/BlogTaxonomyPage';
import { ContactInboxPage } from './pages/ContactInboxPage';

export function App() {
  return (
    <Routes>
      {/* Public Route */}
      <Route path="/login" element={<Login />} />

      {/* Protected Administrative Shell */}
      <Route element={<ProtectedRoute />}>
        {/* Full-screen routes — no AdminLayout sidebar/header */}
        <Route path="/pages/:id/builder" element={<PageBuilderPage />} />

        {/* Standard admin routes — with AdminLayout */}
        <Route element={<AdminLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pages" element={<PagesListPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/experience" element={<ExperiencePage />} />
          <Route path="/education" element={<EducationPage />} />
          <Route path="/certifications" element={<CertificationsPage />} />
          <Route path="/testimonials" element={<TestimonialsPage />} />
          <Route path="/blog" element={<BlogPostsPage />} />
          <Route path="/blog/new" element={<BlogPostEditorPage />} />
          <Route path="/blog/:id/edit" element={<BlogPostEditorPage />} />
          <Route path="/media" element={<MediaLibraryPage />} />
          <Route path="/menus" element={<MenusPage />} />
          <Route path="/categories" element={<BlogTaxonomyPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/theme" element={<ThemeEditorPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/seo" element={<SeoPage />} />
          <Route path="/logs" element={<AuditLogsPage />} />
          <Route path="/messages" element={<ContactInboxPage />} />
        </Route>
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
