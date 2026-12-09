# Prompt 001 — Project Foundation

**Status:** Pending approval  
**Date:** 2026-10-06  
**Author:** Engineering Agent

---

## Objective

Establish the monorepo foundation for the Paul Augustine Owoicho Portfolio CMS.

This prompt covers the initial scaffold only. No CMS features, no public frontend, no authentication logic, no database migrations, and no page builder are included here.

---

## Scope

1. Initialize a pnpm-based monorepo workspace at the project root.
2. Create the `apps/admin`, `apps/api`, `apps/web` (stub only), and `packages/*` directories.
3. Scaffold `apps/admin` — Vite + React + TypeScript with Tailwind CSS v3 configured.
4. Scaffold `apps/api` — Fastify + TypeScript stub.
5. Scaffold `packages/types` — shared TypeScript type definitions.
6. Scaffold `packages/validation` — shared Zod schemas.
7. Scaffold `packages/ui` — shared component package (empty, ready for components).
8. Scaffold `packages/config` — shared configuration (tsconfig base, eslint base).
9. Configure the design token/theme foundation in `apps/admin` using the UI System Design.
10. Create `.env.example` files for `apps/admin` and `apps/api`.
11. Create root-level tooling config: `turbo.json`, root `package.json`, `.gitignore`, `.npmrc`.
12. Create initial `README.md` at root level.
13. Verify builds and dev server starts.

---

## Files / Modules Affected

### New files (root)

```
package.json          (pnpm workspace root)
pnpm-workspace.yaml
turbo.json
.gitignore
.npmrc
.nvmrc
README.md
```

### New apps

```
apps/admin/
  package.json
  vite.config.ts
  tsconfig.json
  tsconfig.app.json
  tsconfig.node.json
  index.html
  src/
    main.tsx
    App.tsx
    index.css          <- design tokens CSS variables
    vite-env.d.ts
  tailwind.config.ts
  postcss.config.js
  .env.example

apps/api/
  package.json
  tsconfig.json
  src/
    index.ts           <- Fastify server entry
    config.ts          <- env config
  .env.example

apps/web/
  package.json         (stub - not built yet)
  README.md
```

### New packages

```
packages/types/
  package.json
  tsconfig.json
  src/
    index.ts

packages/validation/
  package.json
  tsconfig.json
  src/
    index.ts

packages/ui/
  package.json
  tsconfig.json
  src/
    index.ts

packages/config/
  package.json
  tsconfig.base.json
  eslint.base.js
```

---

## Data Changes

None. No database schema or migrations in this prompt.

---

## API Changes

None. The API stub starts a Fastify server on port 4000 and returns a health check on `GET /health`.

---

## UI Changes

`apps/admin`:

- Vite + React + TypeScript
- Tailwind CSS v3 configured
- CSS custom properties established in `index.css` reflecting all brand tokens from `docs/UI-SYSTEM-DESIGN.md`
- Light theme and dark theme token sets
- Google Fonts loaded: Inter, Space Grotesk, JetBrains Mono
- A minimal placeholder page confirming the CMS shell will go here (not the final UI)

---

## Design Tokens Established

From `docs/UI-SYSTEM-DESIGN.md` sections 4 and 5:

**Brand:**
- `--color-primary: #4F46E5`
- `--color-primary-dark: #3730A3`
- `--color-accent: #E07A6F`
- `--color-highlight: #F59E0B`

**Light theme:**
- `--color-background: #F8FAFC`
- `--color-surface: #FFFFFF`
- `--color-text: #0F172A`
- `--color-text-muted: #475569`
- `--color-border: #E2E8F0`

**Dark theme** (via `[data-theme="dark"]`):
- `--color-background: #0B1020`
- `--color-surface: #121A2F`
- `--color-text: #E2E8F0`
- `--color-border: #24304A`

**Semantic tokens:**
- `--color-success`, `--color-warning`, `--color-error`, `--color-info`
- Elevation shadows (small/medium/large)
- Radius tokens (small/medium/large/xl/pill)
- Spacing scale (4px base)

---

## Technology Versions

| Package | Version |
|---|---|
| Node.js | v24.18.0 (existing) |
| pnpm | 9.x (via corepack) |
| Turborepo | latest |
| React | 18.x |
| TypeScript | 5.x |
| Vite | 5.x |
| Tailwind CSS | 3.4.x |
| Fastify | 4.x |
| Zod | 3.x |

---

## Security Considerations

- `.env.example` files committed; actual `.env` files in `.gitignore`.
- No secrets in source code.
- API stub exposes only the health endpoint.

---

## Acceptance Criteria

- [ ] `pnpm install` succeeds from root.
- [ ] `pnpm --filter admin dev` starts the Vite dev server.
- [ ] Admin app loads in browser showing the placeholder page.
- [ ] `pnpm --filter api dev` starts the Fastify server.
- [ ] `GET http://localhost:4000/health` returns `{ "status": "ok" }`.
- [ ] `pnpm --filter admin build` succeeds.
- [ ] TypeScript check passes across all packages.
- [ ] Design tokens visible in browser devtools CSS variables.
- [ ] Both light and dark theme CSS variable sets are present in the stylesheet.

---

## Architectural Decisions Requiring Interpretation

1. **Turborepo**: AGENTS.md says "modular monorepo" without naming Turborepo. Selected as the standard build-pipeline tool.
2. **pnpm**: AGENTS.md does not specify a package manager. pnpm selected for workspace protocol and disk efficiency.
3. **Tailwind CSS v3**: v3.4.x selected (v4 has breaking changes affecting shadcn/ui compatibility).
4. **`apps/web` stub**: Public frontend is out of scope; directory reserved to maintain architecture.

---

## Open Questions

1. Is `pnpm` acceptable, or does the user prefer `npm` workspaces?
2. Tailwind CSS v3 or v4?
3. Should `.nvmrc` pin to Node 24 or LTS 20?
4. Should `git init` be included?
5. Will Turborepo remote caching be configured?
