# Prompt 004 — CMS Content Types & Structured Models

**Status:** Pending approval  
**Date:** 2026-11-02  
**Author:** Engineering Agent

---

## Objective

Establish the structured portfolio content types, database tables, validation schemas, backend CRUD APIs, and administrative management interfaces for:
1. **Projects & Project Categories**
2. **Skills & Skill Categories**
3. **Services**
4. **Experience** (Career history)
5. **Education**
6. **Certifications**
7. **Testimonials**

This provides the core structured data backbone of the portfolio platform, allowing the administrator to manage all portfolio items from the Admin CMS without editing code.

---

## Scope

1. **Database Schema (Drizzle ORM)**:
   - Add PostgreSQL tables to `apps/api/src/db/schema.ts`:
     - `project_categories`: id, name, slug, description, display_order, created_at, updated_at
     - `projects`: id, title, slug, short_description, long_description, category_id, featured_image, live_url, repo_url, role, client, start_date, end_date, technologies (JSON array), challenge, solution, results, status (`draft`, `published`, `archived`, `trashed`), display_order, created_at, updated_at
     - `skill_categories`: id, name, slug, display_order, created_at, updated_at
     - `skills`: id, name, category_id, icon, proficiency, years_experience, status, display_order, created_at, updated_at
     - `services`: id, title, slug, description, icon, featured, display_order, status, created_at, updated_at
     - `experiences`: id, company, position, location, start_date, end_date, current_position, description, achievements (JSON array), technologies (JSON array), company_logo, display_order, created_at, updated_at
     - `education`: id, institution, qualification, field, start_date, end_date, description, display_order, created_at, updated_at
     - `certifications`: id, name, issuing_organization, issue_date, expiration_date, credential_id, credential_url, certificate_image, display_order, created_at, updated_at
     - `testimonials`: id, person_name, position, company, testimonial, photo, source_url, featured, status, display_order, created_at, updated_at
   - Generate and apply migration to Neon DB.

2. **Shared Types (`packages/types`)**:
   - Define TypeScript interfaces for each content entity, status enum, and request/response payloads.

3. **Validation Schemas (`packages/validation`)**:
   - Define Zod schemas for create and update payloads for each content entity.

4. **API Layer (`apps/api`)**:
   - Implement route handlers under `/api/v1/`:
     - `/projects` & `/project-categories`
     - `/skills` & `/skill-categories`
     - `/services`
     - `/experience`
     - `/education`
     - `/certifications`
     - `/testimonials`
   - All management endpoints protected by `requireAuth`.
   - Support filtering by status, search, and pagination.

5. **Admin CMS Management Interfaces (`apps/admin`)**:
   - Implement data-table views with:
     - Search & status filters (All, Published, Draft, Archived).
     - Status badges using design system tokens.
     - Action menus (Edit, Duplicate, Trash/Delete).
   - Implement editing forms (drawers/modals or dedicated views) with React Hook Form and Zod validation.
   - TanStack Query hooks for data fetching, caching, and mutations.

---

## Files / Modules Affected

### `packages/types`
```text
src/index.ts                              (update: add Project, Skill, Service, Experience, Education, Certification, Testimonial types)
```

### `packages/validation`
```text
src/index.ts                              (update: add Zod schemas for all content types)
```

### `apps/api`
```text
src/
  db/
    schema.ts                             (update: add tables for all 9 content models)
  routes/
    projects.ts                           (new: project & category endpoints)
    skills.ts                             (new: skill & category endpoints)
    services.ts                           (new: services endpoints)
    experience.ts                         (new: experience endpoints)
    education.ts                          (new: education endpoints)
    certifications.ts                     (new: certifications endpoints)
    testimonials.ts                       (new: testimonials endpoints)
  index.ts                                (update: register content routes)
```

### `apps/admin`
```text
src/
  hooks/
    useProjects.ts                        (new: React Query hooks for projects)
    useSkills.ts                          (new: React Query hooks for skills)
    useServices.ts                        (new: React Query hooks for services)
    useExperience.ts                      (new: React Query hooks for experience)
    useEducation.ts                       (new: React Query hooks for education)
    useCertifications.ts                  (new: React Query hooks for certifications)
    useTestimonials.ts                    (new: React Query hooks for testimonials)
  components/
    content/
      DataTable.tsx                       (new: reusable accessible data table)
      StatusBadge.tsx                     (new: standard status pill)
      ConfirmDialog.tsx                   (new: confirmation modal for delete actions)
  pages/
    ProjectsPage.tsx                      (new: projects listing & manager)
    SkillsPage.tsx                        (new: skills listing & manager)
    ServicesPage.tsx                      (new: services listing & manager)
    ExperiencePage.tsx                    (new: experience listing & manager)
    EducationPage.tsx                     (new: education listing & manager)
    CertificationsPage.tsx                (new: certifications listing & manager)
    TestimonialsPage.tsx                  (new: testimonials listing & manager)
  App.tsx                                 (update: connect new pages to router)
```

---

## Data Changes

- **New Tables in Neon PostgreSQL**:
  - `project_categories`
  - `projects`
  - `skill_categories`
  - `skills`
  - `services`
  - `experiences`
  - `education`
  - `certifications`
  - `testimonials`

---

## API Changes

- `GET /api/v1/projects` (list with optional `?status=`, `?category=`, `?search=`)
- `POST /api/v1/projects` (create project)
- `GET /api/v1/projects/:id` (fetch single project)
- `PUT /api/v1/projects/:id` (update project)
- `DELETE /api/v1/projects/:id` (delete / trash project)
- Matching CRUD endpoints for `skills`, `services`, `experience`, `education`, `certifications`, and `testimonials`.

---

## UI Changes

- Replaces placeholder pages with interactive administrative views conforming to `docs/UI-SYSTEM-DESIGN.md`:
  - Clean data tables with hover states, sorting indicators, and responsive overflow.
  - Consistent status badges:
    - Published: Emerald pill (`bg-emerald-500/10 text-emerald-500`)
    - Draft: Amber/Highlight pill (`bg-highlight/10 text-highlight`)
    - Archived: Muted pill (`bg-surface-elevated text-text-muted`)
  - Add/Edit drawers and dialogs with styled form inputs and validation feedback.

---

## Security Considerations

- All mutation routes (`POST`, `PUT`, `DELETE`) and admin listing endpoints strictly require an active authenticated admin session.
- Slugs are validated against injection patterns.
- Client and server both validate input payloads using shared Zod schemas.

---

## Acceptance Criteria

- [ ] Database migrations execute successfully against Neon PostgreSQL.
- [ ] Endpoints respond with typed JSON adhering to `ApiResponse<T>`.
- [ ] Administrator can create, view, edit, and delete items for all 7 entity types from the Admin CMS.
- [ ] Status changes (`draft` &harr; `published` &harr; `archived`) work reliably and reflect immediately in the UI.
- [ ] `pnpm --filter admin type-check` and `pnpm --filter api type-check` pass with 0 errors.
- [ ] `pnpm --filter admin build` succeeds.

---

## Tests and Checks

1. **Migration Verification:**
   - Run `pnpm --filter api db:migrate` and verify tables created in Neon.
2. **API CRUD Verification:**
   - Create test entries via API or Admin UI.
   - Verify retrieval, update, and deletion.
3. **Admin UI Usability Check:**
   - Navigate to `/projects`, `/services`, `/skills`, `/experience`, `/education`, `/certifications`, `/testimonials`.
   - Test creating, editing, and filtering records.

