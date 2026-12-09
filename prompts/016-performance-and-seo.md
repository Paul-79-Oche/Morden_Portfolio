# Prompt 016 — Performance Optimization, Code-Splitting & Dynamic SEO Head Injection

## Objective

Optimize public frontend performance, bundle size, and search engine/social discovery for **Paul Augustine Owoicho Portfolio**.
This prompt introduces route-level code splitting using `React.lazy` and `Suspense`, refined vendor chunking in Vite, a `ScrollToTop` router restoration utility, and a comprehensive dynamic `SeoHead` component that synchronizes document title, description, canonical URL, OpenGraph, and Twitter Card tags with CMS SEO settings.

---

## Scope

### 1. Dynamic SEO & Social Head Manager (`apps/web/src/components/seo/SeoHead.tsx`)
A dedicated component integrated into `PageLayout.tsx` that manages document `<head>` metadata using DOM mutation or helmet-style updates:
- **Title**: Formats title using `seoTitle` and `seoSettings.metaTitleTemplate` (e.g. `{{title}} | Paul Augustine Owoicho`).
- **Description**: Uses page-specific `seoDescription` or falls back to `seoSettings.defaultMetaDescription`.
- **Robots**: Sets `meta[name="robots"]` to `index, follow` or `noindex, nofollow` based on `seoSettings.robotsIndex` and `seoSettings.robotsFollow`.
- **Canonical URL**: Injects `<link rel="canonical" href="...">` calculated from `seoSettings.canonicalBaseUrl` + current `location.pathname`.
- **OpenGraph**:
  - `og:title`
  - `og:description`
  - `og:url`
  - `og:type` (`website` or `article`)
  - `og:image` (page featured image or `seoSettings.ogImageUrl`)
- **Twitter Cards**:
  - `twitter:card` (from `seoSettings.twitterCardType` or `summary_large_image`)
  - `twitter:site` and `twitter:creator` (from `seoSettings.twitterHandle`)
  - `twitter:title`
  - `twitter:description`
  - `twitter:image`

### 2. Route-Level Code-Splitting (`apps/web/src/App.tsx`)
- Lazy load all top-level routes using `React.lazy()`:
  - `HomePage`
  - `ProjectsPage`
  - `ProjectDetailPage`
  - `BlogPage`
  - `BlogPostPage`
  - `ContactPage`
  - `NotFoundPage`
- Wrap routes in `<Suspense fallback={<PageLoadingFallback />}>` to eliminate unnecessary initial bundle weight.

### 3. Scroll Restoration on Route Change (`apps/web/src/components/layout/ScrollToTop.tsx`)
- Router listener component that resets window scroll position (`window.scrollTo(0, 0)`) on every route change, unless an anchor hash (`#...`) is present.

### 4. Vite Chunk Splitting Optimization (`apps/web/vite.config.ts`)
- Group vendor dependencies into separate cached chunks:
  - `vendor-react`: `['react', 'react-dom']`
  - `vendor-router`: `['react-router-dom']`
  - `vendor-query`: `['@tanstack/react-query', 'axios']`
  - `vendor-icons`: `['lucide-react']`
- Ensures entry bundle is minimal and subsequent route visits download only small, cached page chunks.

### 5. Media Performance Enhancements
- Audit all image tags across components (`ProjectsBlock`, `ProjectDetailPage`, `BlogPage`, `BlogPostPage`, `AuthorSignature`) to ensure `loading="lazy"` and `decoding="async"`.

---

## Files Affected / Created

```
apps/web/
├── vite.config.ts                     ← Updated (refined manualChunks for optimal caching)
├── src/
│   ├── App.tsx                        ← Updated (React.lazy + Suspense for all routes)
│   ├── components/
│   │   ├── seo/
│   │   │   └── SeoHead.tsx            ← New (dynamic OpenGraph, Twitter, canonical, robots injection)
│   │   └── layout/
│   │       ├── PageLayout.tsx         ← Updated (integrate SeoHead)
│   │       └── ScrollToTop.tsx        ← New (automatic scroll restoration on navigation)
```

---

## Data Changes
None. Utilizes existing `seo_settings` table from PostgreSQL and CMS bootstrap data.

---

## API Changes
None. Consumes existing `/api/v1/public/bootstrap` data.

---

## UI Changes
- No visual regressions to page layouts.
- Route transitions are smooth and fast.
- Clean loading state during async chunk loads.
- Rich preview cards when links to the portfolio are shared on Twitter/X, LinkedIn, Discord, or Slack.

---

## Security Considerations
- Dynamic meta values are escaped when setting DOM attributes to prevent attribute injection.
- Canonical URLs validated against URL protocols.

---

## Acceptance Criteria
1. Initial bundle size is reduced: each route is isolated in its own chunk in `dist/assets/`.
2. Visiting routes renders seamlessly via `React.lazy` and `Suspense`.
3. Navigating between pages automatically resets scroll position to top.
4. Document `<head>` contains valid OpenGraph (`og:*`), Twitter Card (`twitter:*`), canonical link, and robots meta tags driven by CMS SEO settings.
5. `pnpm --filter web type-check` reports 0 TypeScript errors.
6. `pnpm --filter web build` builds cleanly with optimized chunk split.

---

## Tests / Checks
```bash
pnpm --filter web type-check
pnpm --filter web build
```
- Inspect `dist/assets/` output to verify chunk separation.
- Inspect `<head>` elements in browser dev tools to verify `og:*`, `twitter:*`, and `canonical` tags update on navigation.

