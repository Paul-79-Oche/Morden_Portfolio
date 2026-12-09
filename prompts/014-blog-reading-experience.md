# Prompt 014 — Public Blog Reading Experience & Social Sharing

## Objective

Elevate the public blog into a reader-centric, technical publishing platform for **Paul Augustine Owoicho**.
This prompt enhances the article reading page (`/blog/:slug`) with rich markdown rendering, syntax-styled code blocks with copy actions, dynamic table of contents, scroll reading progress bar, social sharing actions, author profile signature, and related articles. It also enhances the blog directory (`/blog`) with keyword search and category filtering.

---

## Scope

### 1. Markdown Article Renderer (`apps/web/src/components/blog/MarkdownContent.tsx`)
A dedicated markdown renderer for blog post bodies that supports:
- **Headings (`#`, `##`, `###`, `####`)**: Automatically generates URL-safe slug IDs (`id="..."`) so anchors can be linked and referenced by the Table of Contents.
- **Code Blocks**: Formatted with `font-mono`, dark background (`bg-[#0D1117]` or `bg-surface-elevated`), language pill badge (e.g. `typescript`, `bash`, `python`), line numbering or clean padding, and a top-right **"Copy Code"** button with copy/copied states.
- **Inline Code**: Styled with `font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded text-body-sm`.
- **Blockquotes**: Border-left in `border-primary`, italicized muted text.
- **Lists**: Ordered and unordered lists with custom bullet/number styling.
- **Links & Images**: External links open with `target="_blank" rel="noreferrer"`; images have rounded borders and caption support.

### 2. Reading Progress Indicator (`apps/web/src/components/blog/ReadingProgressBar.tsx`)
- Fixed top progress bar (`h-1 bg-primary z-50 fixed top-0 left-0 transition-all duration-75`) that calculates scroll percentage through the article body.

### 3. Dynamic Table of Contents (`apps/web/src/components/blog/TableOfContents.tsx`)
- Parses `##` (H2) and `###` (H3) headings from the post content.
- Renders a sticky desktop sidebar (`sticky top-24`).
- Highlights the currently active heading as the reader scrolls using `IntersectionObserver` or window scroll monitoring.
- Smooth scroll on click.

### 4. Social Sharing & Actions (`apps/web/src/components/blog/SocialShare.tsx`)
- Share buttons for:
  - **X (Twitter)**: Generates `https://twitter.com/intent/tweet?text=...&url=...`
  - **LinkedIn**: Generates `https://www.linkedin.com/sharing/share-offsite/?url=...`
  - **Copy Link**: Copies canonical URL to clipboard with visual tooltip feedback ("Link copied!").

### 5. Author Signature & Bio Block (`apps/web/src/components/blog/AuthorSignature.tsx`)
- Card positioned at the end of each article featuring:
  - Author name, professional title, and short bio from `useBootstrap().data.profile`.
  - Links to social profiles (GitHub, LinkedIn, Twitter).

### 6. Related Articles (`apps/web/src/components/blog/RelatedArticles.tsx`)
- Displays up to 3 related articles from the same category (or recent articles if in the same category there are fewer than 3), excluding the current post.

### 7. Blog Directory Search & Category Filter (`apps/web/src/pages/BlogPage.tsx`)
- Real-time search input filter (filters by title, excerpt, and tags).
- Category pill filters (`All`, plus unique category names from loaded posts or bootstrap).
- Empty search state with "Clear search" button.

---

## Files Affected / Created

```
apps/web/src/
├── components/
│   └── blog/
│       ├── MarkdownContent.tsx        ← New (custom markdown & code block renderer)
│       ├── CodeBlock.tsx              ← New (code block with copy-to-clipboard)
│       ├── ReadingProgressBar.tsx     ← New (fixed scroll progress bar)
│       ├── TableOfContents.tsx        ← New (heading extraction & active section highlight)
│       ├── SocialShare.tsx            ← New (social sharing buttons & copy link)
│       ├── AuthorSignature.tsx        ← New (end-of-article author profile card)
│       └── RelatedArticles.tsx        ← New (contextual related post cards)
├── pages/
│   ├── BlogPostPage.tsx               ← Updated (integrate TOC, progress bar, share, author, related)
│   └── BlogPage.tsx                   ← Updated (add search input and category filter)
```

---

## Data Changes
None. No database migrations required.

---

## API Changes
None. Utilizes existing public endpoints (`GET /api/v1/public/blog` and `GET /api/v1/public/blog/:slug`).

---

## UI Changes
- Article page upgraded to a 2-column layout on desktop:
  - Left/Main (65–70%): Article header, social share bar, markdown body, tags, author signature, related posts.
  - Right sidebar (30–35%): Sticky Table of Contents and quick actions.
- Reading progress bar visible at the top edge of the browser viewport during article reading.
- Code blocks rendered with high-contrast developer theme and one-click copy button.
- Consistent with `docs/UI-SYSTEM-DESIGN.md` and design tokens (`bg-surface`, `text-text-base`, `border-border`, etc.).

---

## Security Considerations
- Content rendered from the CMS is sanitized / parsed structurally (no `eval`, no arbitrary script execution).
- Links with `target="_blank"` include `rel="noreferrer noopener"`.
- Clipboard copy API guarded with fallback for permissions.

---

## Acceptance Criteria
1. Reading progress bar smoothly updates scroll percentage as the user scrolls through `/blog/:slug`.
2. Headings inside the article body have generated anchor IDs and render inside the sticky Table of Contents.
3. Clicking a TOC item smoothly scrolls to that heading in the article.
4. Code blocks in articles display a copy button; clicking it copies the code and displays "Copied!" feedback.
5. Social share buttons open appropriate share intents for X and LinkedIn; "Copy Link" copies URL.
6. Author signature displays Paul Augustine Owoicho's profile from CMS bootstrap.
7. Related articles component displays up to 3 other published posts.
8. `/blog` directory supports live search filtering by title/excerpt and category filtering.
9. `pnpm --filter web type-check` reports 0 TypeScript errors.
10. `pnpm --filter web build` builds cleanly.

---

## Tests / Checks
```bash
pnpm --filter web type-check
pnpm --filter web build
```
- Open `/blog`: verify search and category filtering works.
- Open any `/blog/:slug`: verify reading progress bar, table of contents, code block copy button, author signature, and related posts.

