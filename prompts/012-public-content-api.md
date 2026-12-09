# Prompt 012 — Public Content Delivery API & Preview System

## 1. Objective
Establish the authoritative, read-only Public Content Delivery API (`/api/v1/public/*`) and secure preview subsystem for the Paul Augustine Owoicho Portfolio CMS. This serves as the frozen, stable data contract that the future client-side public portfolio (`apps/web`) will consume without touching admin routes or private drafts.

## 2. Scope
- **Public Endpoints (`apps/api/src/routes/public.ts`):**
  - `GET /api/v1/public/bootstrap` — Bundles global site settings, brand profile (Paul Augustine Owoicho), active theme design tokens, and navigation menus (header/footer/mobile) in a single fast call for initial frontend load.
  - `GET /api/v1/public/pages/:slug` — Delivers published page blocks. Supports optional authorized preview token (`?preview=true&token=...`) to inspect drafts without publishing.
  - `GET /api/v1/public/projects` — Published projects with categories and technology tags.
  - `GET /api/v1/public/projects/:slug` — Single published project case study.
  - `GET /api/v1/public/blog` — Published articles with category, tags, and pagination.
  - `GET /api/v1/public/blog/:slug` — Single published article.
  - `GET /api/v1/public/resume` — Published experience, education, certifications, and skills.
  - `GET /api/v1/public/services` — Published services.
  - `GET /api/v1/public/testimonials` — Published testimonials.
  - `GET /api/v1/public/seo` — Global SEO metadata, robots indexing rules, and redirect lookup (`/api/v1/public/redirect?path=...`).
  - `POST /api/v1/public/contact` — Inquiry submission.
- **Secure Preview Engine:**
  - `POST /api/v1/pages/:id/preview-token` (authenticated): Generates a signed, short-lived (15-minute) preview token for drafting pages.
  - Validation of preview tokens on public routes to allow authorized draft viewing.

## 3. Files & Modules Likely Affected
- `packages/types/src/index.ts` (Public API response contracts)
- `apps/api/src/routes/public.ts` (Public endpoints)
- `apps/api/src/routes/pages.ts` (Preview token generation)
- `apps/api/src/index.ts` (Route mounting under `/api/v1/public`)

## 4. Security Considerations
- Never expose `draft`, `archived`, or `trashed` content on standard public endpoints.
- Preview tokens must be non-guessable, signed, and expire within 15 minutes.
- Public routes must not expose user password hashes, session cookies, or internal audit logs.
- Sensitive environment variables are kept on the server.

## 5. Acceptance Criteria
- [ ] Public API returns clean, published-only content for all portfolio entities.
- [ ] Bootstrap endpoint delivers settings, profile, theme tokens, and menus in one request.
- [ ] Secure preview mechanism allows inspecting unpublished pages when a valid token is provided.
- [ ] Type-check passes with 0 errors across all workspaces.

## 6. Tests & Verification
- `pnpm --filter api type-check` (0 errors)
- `pnpm --filter admin type-check` (0 errors)

