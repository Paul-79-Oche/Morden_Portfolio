# Prompt 013 — Public Portfolio Frontend Foundation

## Objective

Bootstrap `apps/web` as a fully functional public-facing React + TypeScript + Vite + Tailwind CSS application.

The public frontend consumes published content exclusively through the public REST API (`/api/v1/public/*`).
It must reflect the brand tokens that the admin may configure through the Theme Editor (dynamic CSS variables).

This is the first stage of the public portfolio for **Paul Augustine Owoicho**. The design language follows
`docs/UI-SYSTEM-DESIGN.md` and the brand direction in `AGENTS.md §4–5`.

---

## Scope

### 1. Package Setup (`apps/web/package.json`)

Replace the stub with a full `package.json`:

- `react`, `react-dom`
- `react-router-dom`
- `@tanstack/react-query`
- `axios`
- `lucide-react`
- `@portfolio/types` (workspace)
- Dev: `typescript`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `postcss`, `autoprefixer`, `@types/react`, `@types/react-dom`

### 2. Build Tooling

- `apps/web/vite.config.ts` — React plugin, `@` alias → `./src`, dev server on port **5174**, proxy `/api` → `http://localhost:4000` with rewrite strip `/api` → `''`; manual chunks: `react` vendor
- `apps/web/tsconfig.json` — Strict TypeScript, ESNext, path alias `@/*`
- `apps/web/postcss.config.cjs` — TailwindCSS + autoprefixer
- `apps/web/tailwind.config.ts` — Identical token mappings to admin (`bg-primary`, `text-text-muted`, etc.), content: `./index.html`, `./src/**/*.{ts,tsx}`, `../../packages/ui/src/**/*.{ts,tsx}`
- `apps/web/index.html` — Google Fonts: Inter, Space Grotesk, JetBrains Mono; mount point `#root`
- `apps/web/src/index.css` — Identical CSS custom property foundation as admin `index.css`; the `useTheme` hook will override variables at runtime

### 3. Entry Point

**`apps/web/src/main.tsx`**

```
ReactDOM.createRoot → App (wrapped in QueryClientProvider + BrowserRouter)
```

**`apps/web/src/App.tsx`**

```
Loads bootstrap data via useBootstrap()
Applies theme variables via useTheme()
Renders Routes:
  /               → HomePage
  /projects       → ProjectsPage
  /projects/:slug → ProjectDetailPage
  /blog           → BlogPage
  /blog/:slug     → BlogPostPage
  *               → 404 (NotFoundPage, inline or simple component)
```

### 4. API Client

**`apps/web/src/lib/api.ts`**

- Axios instance with `baseURL: '/api/v1/public'`
- Response interceptor to unwrap `.data` from the API envelope (`ApiSuccess<T>`)
- Named exports for each public endpoint:
  - `fetchBootstrap()` → `GET /bootstrap`
  - `fetchPage(slug)` → `GET /pages/:slug`
  - `fetchProjects(params?)` → `GET /projects`
  - `fetchProject(slug)` → `GET /projects/:slug`
  - `fetchBlogPosts(params?)` → `GET /blog`
  - `fetchBlogPost(slug)` → `GET /blog/:slug`
  - `fetchResume()` → `GET /resume`
  - `fetchServices()` → `GET /services`
  - `fetchTestimonials()` → `GET /testimonials`
  - `submitContact(data)` → `POST /api/v1/contact` (uses a separate axios instance without base prefix)

### 5. Data Hooks

**`apps/web/src/hooks/useBootstrap.ts`**

- TanStack Query `useQuery` with key `['bootstrap']`
- Calls `fetchBootstrap()`
- Returns `{ data, isLoading, isError }`
- `staleTime: Infinity` — bootstrap data is treated as stable per session

**`apps/web/src/hooks/useTheme.ts`**

- Accepts theme data from bootstrap
- On mount and whenever theme changes, sets CSS custom properties on `document.documentElement`:
  - `--brand-primary`, `--brand-primary-dark`, `--brand-accent`, `--brand-highlight`
  - Light/dark raw values: `--light-background`, `--light-surface`, `--light-text`, `--light-text-muted`, `--light-border`
  - Dark raw values: `--dark-background`, `--dark-surface`, `--dark-text`, `--dark-border`
  - Radius, font family if stored in theme
- If theme data is `null` or absent, the CSS defaults from `index.css` remain unchanged

### 6. Layout Components

**`apps/web/src/components/layout/SiteHeader.tsx`**

- Logo (site name from bootstrap `siteSettings.siteName`)
- Primary navigation from `menus.header.items`; each item is a `<Link>` or `<a>` depending on `isExternal`
- Mobile hamburger menu with slide-down drawer
- CTA button (primary nav CTA if defined, else "Contact")
- Sticky on scroll with backdrop blur

**`apps/web/src/components/layout/SiteFooter.tsx`**

- Site name + tagline
- Footer nav from `menus.footer.items`
- Social links from bootstrap profile `socialLinks` array (icon: map platform name → Lucide icon or simple text link)
- Footer text from `siteSettings.footerText`
- Copyright year (dynamic)

**`apps/web/src/components/layout/PageLayout.tsx`**

- Wraps children with `<SiteHeader>` + `<main>` + `<SiteFooter>`
- Accepts optional `seoMeta` prop (title, description) — sets `document.title`

### 7. Block Components

Each component lives in `apps/web/src/components/blocks/`.

All block components receive typed props derived from `PageBlock.content` (from `@portfolio/types`).

#### 7.1 `HeroBlock.tsx`
- Eyebrow text (e.g. "Software Developer")
- Large display heading
- Short description paragraph
- Up to 2 CTA buttons (primary, secondary)
- Optional profile image (right column, rounded)
- Left-aligned text, full-viewport-height section
- Background: subtle radial gradient using `--color-primary` at very low opacity

#### 7.2 `StatsBlock.tsx`
- Grid of stat cards (number + label)
- Numbers use `font-display` and `text-primary`
- CMS content: array of `{ value: string; label: string }`
- **Never invent or hardcode numbers** — renders only what CMS provides

#### 7.3 `AboutBlock.tsx`
- Section heading, body text (rich text paragraphs)
- Optional secondary image
- Optional availability badge

#### 7.4 `ProjectsBlock.tsx`
- Fetches published projects from `/api/v1/public/projects` (or uses pre-fetched page data)
- Grid of project cards: title, short description, technologies, featured image, links
- "View all projects" link → `/projects`

#### 7.5 `ServicesBlock.tsx`
- Fetches or uses services from bootstrap/page data
- Icon grid or card layout: icon, title, description

#### 7.6 `SkillsBlock.tsx`
- Grouped by skill category
- Chip/badge layout per skill; no fake progress bars

#### 7.7 `ExperienceBlock.tsx`
- Vertical timeline: company, position, dates, description bullets

#### 7.8 `TestimonialsBlock.tsx`
- Card carousel or grid: quote, person name, position, company, photo

#### 7.9 `ContactCTABlock.tsx`
- Prominent CTA section: heading, sub-heading, button linking to `/#contact` or mailto

#### 7.10 `RichTextBlock.tsx`
- Renders stored HTML or plain markdown-style text from the page builder

### 8. Block Renderer

**`apps/web/src/components/blocks/BlockRenderer.tsx`**

```ts
const BLOCK_REGISTRY: Record<string, React.FC<{ block: PageBlock }>> = {
  hero: HeroBlock,
  stats: StatsBlock,
  about: AboutBlock,
  projects: ProjectsBlock,
  services: ServicesBlock,
  skills: SkillsBlock,
  experience: ExperienceBlock,
  testimonials: TestimonialsBlock,
  contact_cta: ContactCTABlock,
  rich_text: RichTextBlock,
};
```

Renders blocks in `orderIndex` order. Skips blocks where `isVisible === false`. Unknown block types are silently skipped.

### 9. Pages

**`apps/web/src/pages/HomePage.tsx`**

- Fetches the `home` page via `fetchPage('home')`
- If the page has blocks, renders them through `BlockRenderer`
- If no CMS page exists for `'home'`, shows a placeholder message: "Portfolio coming soon — configure the homepage in the Admin CMS."
- Wraps in `<PageLayout>`

**`apps/web/src/pages/ProjectsPage.tsx`**

- Calls `fetchProjects()`
- Grid of project cards with filter by category (client-side)
- Each card links to `/projects/:slug`

**`apps/web/src/pages/ProjectDetailPage.tsx`**

- Calls `fetchProject(slug)` using `useParams()`
- Renders: title, role, client, dates, technologies (chips), challenge/solution/results, gallery, live/repo links
- Back to projects link
- If 404 from API, renders NotFoundPage inline

**`apps/web/src/pages/BlogPage.tsx`**

- Calls `fetchBlogPosts()` with pagination
- Post cards: featured image, title, excerpt, category, read time, date
- Each links to `/blog/:slug`

**`apps/web/src/pages/BlogPostPage.tsx`**

- Calls `fetchBlogPost(slug)`
- Full article: title, featured image, author, date, category, tags, body
- Sets `document.title` to post title

**`apps/web/src/pages/NotFoundPage.tsx`**

- Simple 404 message with "Go home" link

### 10. Shared UI

**`apps/web/src/components/ui/`**

- `Button.tsx` — variants: `primary`, `secondary`, `ghost`, `outline`
- `Badge.tsx` — chip/tag display
- `Card.tsx` — surface card with optional hover
- `Spinner.tsx` — loading indicator
- `SectionHeader.tsx` — section eyebrow + heading + optional subheading

These are lightweight standalone components scoped to `apps/web` (not duplicating packages/ui unless it already has them).

### 11. `pnpm dev` Script Update

Ensure `apps/web/package.json` scripts include:

```json
"dev": "vite",
"build": "tsc && vite build",
"type-check": "tsc --noEmit",
"preview": "vite preview"
```

The root `package.json` already has a `dev` script that starts all apps concurrently — confirm `web` is included, or add it.

---

## Files Affected / Created

```
apps/web/
├── package.json                       ← Replace stub
├── vite.config.ts                     ← New
├── tsconfig.json                      ← New
├── postcss.config.cjs                 ← New
├── tailwind.config.ts                 ← New
├── index.html                         ← New
├── src/
│   ├── index.css                      ← New (design token foundation)
│   ├── main.tsx                       ← New
│   ├── App.tsx                        ← New
│   ├── lib/
│   │   └── api.ts                     ← New
│   ├── hooks/
│   │   ├── useBootstrap.ts            ← New
│   │   └── useTheme.ts                ← New
│   ├── components/
│   │   ├── layout/
│   │   │   ├── SiteHeader.tsx         ← New
│   │   │   ├── SiteFooter.tsx         ← New
│   │   │   └── PageLayout.tsx         ← New
│   │   ├── blocks/
│   │   │   ├── BlockRenderer.tsx      ← New
│   │   │   ├── HeroBlock.tsx          ← New
│   │   │   ├── StatsBlock.tsx         ← New
│   │   │   ├── AboutBlock.tsx         ← New
│   │   │   ├── ProjectsBlock.tsx      ← New
│   │   │   ├── ServicesBlock.tsx      ← New
│   │   │   ├── SkillsBlock.tsx        ← New
│   │   │   ├── ExperienceBlock.tsx    ← New
│   │   │   ├── TestimonialsBlock.tsx  ← New
│   │   │   ├── ContactCTABlock.tsx    ← New
│   │   │   └── RichTextBlock.tsx      ← New
│   │   └── ui/
│   │       ├── Button.tsx             ← New
│   │       ├── Badge.tsx              ← New
│   │       ├── Card.tsx               ← New
│   │       ├── Spinner.tsx            ← New
│   │       └── SectionHeader.tsx      ← New
│   └── pages/
│       ├── HomePage.tsx               ← New
│       ├── ProjectsPage.tsx           ← New
│       ├── ProjectDetailPage.tsx      ← New
│       ├── BlogPage.tsx               ← New
│       ├── BlogPostPage.tsx           ← New
│       └── NotFoundPage.tsx           ← New
```

Root `package.json` — confirm `web` is in concurrent `dev` script.

---

## Data Changes

None. No new database tables or migrations required.

---

## API Changes

None. The public API (`/api/v1/public/*`) is fully implemented in Prompt 012. `apps/web` consumes it as-is.

One addition: the contact form submission uses `POST /api/v1/contact` (already implemented in Prompt 011).

---

## UI Changes

This prompt introduces the entire public-facing UI surface for the first time.

Design rules (from AGENTS.md §5 + docs/UI-SYSTEM-DESIGN.md):

- Semantic tokens only: `bg-primary`, `text-text-muted`, `border-border`, etc.
- Never raw hex values in component files
- Font: Inter (body), Space Grotesk (display/headings), JetBrains Mono (code)
- Responsive: mobile-first, 1-column stacking, breakpoints `sm/md/lg/xl`
- Sections: `py-20 md:py-32` vertical rhythm
- Max content width: `max-w-content` (1280px) centered
- Dark theme support via `[data-theme="dark"]` attribute (default: system preference or CMS setting)

---

## Security Considerations

- No secrets in `apps/web` frontend code
- No `.env` variables containing server credentials
- Preview token (from admin) may be passed as a query param to `fetchPage(slug, token)` — the web app does not generate tokens, only uses ones provided by the admin
- No arbitrary HTML injection — `RichTextBlock` uses `dangerouslySetInnerHTML` **only** for safe, CMS-controlled rich text. If the CMS body is plain text or structured blocks, use structured rendering instead
- Contact form uses honeypot field matching the API (`website` field left blank)

---

## Acceptance Criteria

1. `pnpm --filter web install` succeeds with no errors
2. `pnpm --filter web type-check` reports 0 TypeScript errors
3. `pnpm --filter web build` produces a clean bundle in `apps/web/dist/`
4. `pnpm dev` starts the web app on port **5174**
5. Opening `http://localhost:5174` renders the homepage (with bootstrap data or placeholder)
6. Navigation links render from CMS menu data (or are empty if no menu configured)
7. `/projects` renders published projects (or empty state)
8. `/blog` renders published blog posts (or empty state)
9. `/projects/:slug` and `/blog/:slug` render individual detail pages
10. Unknown routes render the 404 page
11. Theme CSS variables from CMS are applied at runtime (testable by checking `document.documentElement.style`)
12. No raw `#4F46E5` hex values in any `apps/web` source file

---

## Tests / Checks

```bash
pnpm --filter web type-check
pnpm --filter web build
```

Manual checks:
- Dev server starts: `pnpm dev` → open `http://localhost:5174`
- API proxy: `fetch('/api/v1/public/bootstrap')` returns 200 from API (port 4000)
- Homepage renders with or without configured CMS content
- `/projects` and `/blog` pages load without errors

---

## Notes

- Port **5174** is chosen to avoid conflict with admin (5173)
- No SSR, no Next.js — pure client-side React SPA for now
- Blog reading time, related posts, and social share buttons are deferred to Prompt 014
- Contact form UI is deferred to Prompt 015
- Code splitting / lazy loading is deferred to Prompt 016
- Do not invent Paul's bio, stats, project counts, employers, or any personal information
- CMS placeholders are acceptable where real data has not been entered into the CMS

