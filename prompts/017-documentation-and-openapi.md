# Prompt 017 — OpenAPI Specification, Production Documentation & Verification Runbook

## Objective

Deliver the final production readiness milestone for **Paul Augustine Owoicho Portfolio CMS**:
1. Expose interactive **OpenAPI 3.0 / Swagger documentation** on the Fastify API (`/docs` and `/api/v1/openapi.json`).
2. Provide a production-grade root **`README.md`** covering monorepo structure, environment setup, database migrations, seed scripts, and deployment runbooks.
3. Provide a detailed **`docs/VERIFICATION-RUNBOOK.md`** with exact end-to-end verification steps across the Admin CMS (Stage 1) and Public Frontend (Stage 2).

---

## Scope

### 1. OpenAPI & Swagger Documentation (`apps/api`)
- Install `@fastify/swagger` and `@fastify/swagger-ui`.
- Register Swagger plugins in `apps/api/src/index.ts`:
  - Title: "Paul Augustine Owoicho Portfolio CMS API"
  - Version: "1.0.0"
  - Route prefix: `/docs` (interactive Swagger UI) and JSON spec at `/api/v1/openapi.json`.
  - Document all tag groups:
    - `Auth`
    - `Public Delivery`
    - `Pages & Page Builder`
    - `Projects`
    - `Services`
    - `Skills`
    - `Experience`
    - `Education`
    - `Certifications`
    - `Testimonials`
    - `Blog Engine`
    - `Media Library`
    - `Navigation Menus`
    - `Site Settings & Theming`
    - `SEO & Redirects`
    - `Contact Inbox`
    - `Revisions & Auditing`

### 2. Comprehensive Root Documentation (`README.md`)
- **Product Mission**: WordPress-style Admin CMS + Public Frontend for Paul Augustine Owoicho.
- **Monorepo Architecture Diagram**: `apps/admin`, `apps/api`, `apps/web`, `packages/*`.
- **Tech Stack Breakdown**: React, Fastify, Neon PostgreSQL, Drizzle ORM, Cloudinary, Tailwind CSS, TanStack Query.
- **Environment Configuration**: Template instructions for all `.env` variables (`DATABASE_URL`, `CLOUDINARY_*`, `SESSION_SECRET`, etc.).
- **Local Development Runbook**: Commands for running individual services or the entire system concurrently with `pnpm`.
- **Database Management Runbook**: Migrations, studio, seed scripts.

### 3. End-to-End Verification Runbook (`docs/VERIFICATION-RUNBOOK.md`)
- Step-by-step verification guide covering:
  - Admin login & session lifecycle.
  - CRUD operations across all 10 CMS content types.
  - Page builder block creation, reordering, and publishing.
  - Media library Cloudinary uploads and folder organization.
  - Theme editor custom token updates and live CSS variable reflections.
  - Blog post drafting, revision history, and reading time estimation.
  - Contact inbox message flow (honeypot test, unread badge, starring, status transitions).
  - Public frontend rendering of home blocks, project case studies, and blog reading experience.

---

## Files Affected / Created

```
apps/api/
├── package.json                       ← Updated (add @fastify/swagger, @fastify/swagger-ui)
└── src/
    └── index.ts                       ← Updated (register swagger & swagger-ui plugins)
README.md                              ← Updated (comprehensive production documentation)
docs/
└── VERIFICATION-RUNBOOK.md            ← New (end-to-end verification checklist & runbook)
```

---

## Data Changes
None. No database migrations required.

---

## API Changes
- `GET /docs` serves the interactive Swagger UI.
- `GET /api/v1/openapi.json` returns the OpenAPI 3.0 specification document.

---

## UI Changes
None to the public portfolio or admin dashboard. Swagger UI is available at `http://localhost:4000/docs`.

---

## Security Considerations
- In production, Swagger docs can be disabled or restricted via `config.nodeEnv` if desired.
- Sensitive authentication credentials and cookie secrets are never exposed in OpenAPI examples.

---

## Acceptance Criteria
1. `GET http://localhost:4000/docs` returns the Swagger UI interface.
2. `GET http://localhost:4000/api/v1/openapi.json` returns valid OpenAPI 3.0 JSON.
3. Root `README.md` accurately documents the entire repository setup, monorepo packages, and CLI scripts.
4. `docs/VERIFICATION-RUNBOOK.md` provides explicit verification steps for all CMS and frontend features.
5. `pnpm type-check` across the monorepo passes with 0 errors.
6. `pnpm build` across the monorepo builds cleanly.

---

## Tests / Checks
```bash
pnpm --filter api type-check
pnpm type-check
pnpm build
```
- Open `http://localhost:4000/docs` to inspect interactive API documentation.

