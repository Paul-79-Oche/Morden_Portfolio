# Prompt 005 — Visual Page Builder & Blocks System

**Status:** Pending approval  
**Date:** 2026-11-02  
**Author:** Engineering Agent

---



## Objective

Build the WordPress-style **Visual Page Builder** and structured block management system for the **Paul Augustine Owoicho Portfolio CMS**.

This enables the administrator to compose, order, customize, preview, and publish pages (such as the Homepage, About, and custom landing pages) from structured, code-free blocks.

---

## Scope

1. **Database Schema (Drizzle ORM)**:
   - Add tables to `apps/api/src/db/schema.ts`:
     - `pages`: id, title, slug, excerpt, featured_image, is_homepage (boolean), status (`draft`, `published`, `archived`, `trashed`), seo_title, seo_description, created_at, updated_at
     - `page_blocks`: id, page_id (FK references `pages.id` on delete cascade), block_type, order_index (integer), is_visible (boolean), settings (`jsonb`), content (`jsonb`), created_at, updated_at
   - Apply migration to Neon PostgreSQL.
   - Seed default "Home" page populated with standard portfolio blocks.

2. **Block Definitions & Data Models (`packages/types` & `packages/validation`)**:
   - Structured block types:
     - `hero`: Eyebrow, title, description, primary CTA (label + URL), secondary CTA, avatar image.
     - `stats`: Metric items array (value, suffix, label).
     - `about`: Headline, bio, experience years, location, resume URL.
     - `projects`: Headline, subheadline, category filter, limit, layout style.
     - `skills`: Headline, subheadline, category filter, display mode.
     - `services`: Headline, subheadline, layout style.
     - `experience`: Headline, subheadline, layout style.
     - `testimonials`: Headline, subheadline, layout style.
     - `contact_cta`: Headline, description, action button, email address.
     - `rich_text`: Headline, body markdown/HTML.
   - Zod validation schemas for pages and blocks.

3. **Backend API (`apps/api`)**:
   - `GET /api/v1/pages`: List all pages with block count and status.
   - `GET /api/v1/pages/:id`: Retrieve page with full ordered blocks array.
   - `GET /api/v1/pages/by-slug/:slug`: Public/preview helper route.
   - `POST /api/v1/pages`: Create new page.
   - `PUT /api/v1/pages/:id`: Update page details & metadata.
   - `PUT /api/v1/pages/:id/blocks`: Update and reorder page blocks in a transaction.
   - `DELETE /api/v1/pages/:id`: Delete page and cascade blocks.

4. **Admin CMS Interfaces (`apps/admin`)**:
   - Dependencies: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` for fluid drag-and-drop block reordering.
   - **Pages List Screen (`/pages`)**:
     - Table of all pages with status, homepage badge, block counts, and last modified date.
     - "Create Page" action modal.
     - Quick links to "Edit Builder", "Edit Settings", and "Delete".
   - **Visual Page Builder Canvas (`/pages/:id/builder`)**:
     - **Top Bar**: Back to pages, page title, status indicator, Device preview modes (Desktop, Tablet, Mobile), "Save Draft", and "Publish".
     - **Left Pane (Block Library)**: Available blocks palette with intuitive icons. Clicking adds the block to the canvas.
     - **Center Pane (Visual Canvas)**:
       - Drag-and-drop sortable block list.
       - Visual block previews displaying live block content.
       - Floating action bar for each block: Move Up/Down, Duplicate, Visibility Toggle, Delete, and Settings.
     - **Right Pane (Block Inspector / Properties Drawer)**:
       - Form controls bound to the currently selected block's specific content and settings fields.
       - Real-time canvas updates as the user edits properties.

---

## Files / Modules Affected

### `packages/types`
```text
src/index.ts                              (update: add Page, PageBlock, and BlockData types)
```

### `packages/validation`
```text
src/index.ts                              (update: add PageSchema and PageBlockSchema)
```

### `apps/api`
```text
src/
  db/
    schema.ts                             (update: add pages and page_blocks tables)
  routes/
    pages.ts                              (new: page and page block CRUD endpoints)
  index.ts                                (update: register pages route)
```

### `apps/admin`
```text
package.json                              (add dependencies: @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities)
src/
  components/builder/
    BlockPalette.tsx                      (new: draggable/clickable block library drawer)
    BlockInspector.tsx                    (new: contextual property editor for selected block)
    SortableBlockItem.tsx                 (new: dnd-kit sortable container)
    CanvasBlockPreview.tsx                (new: visual preview renderer for each block type)
  pages/
    PagesListPage.tsx                     (new: page management list view)
    PageBuilderPage.tsx                   (new: 3-pane interactive page builder canvas)
  App.tsx                                 (update: connect /pages and /pages/:id/builder routes)
```

---

## Data Changes

- **New Tables in Neon PostgreSQL**:
  - `pages`: Core page records.
  - `page_blocks`: Structured blocks belonging to pages.

---

## API Changes

- `GET /api/v1/pages`
- `POST /api/v1/pages`
- `GET /api/v1/pages/:id`
- `PUT /api/v1/pages/:id`
- `PUT /api/v1/pages/:id/blocks`
- `DELETE /api/v1/pages/:id`

---

## UI Changes

- Implements the 3-pane desktop WordPress-style builder defined in `AGENTS.md` and `docs/UI-SYSTEM-DESIGN.md`:
  - Blocks Palette (Left) &rarr; Page Canvas (Center) &rarr; Properties Inspector (Right).
  - Responsive collapse for smaller screens.
  - Drag handle indicators and smooth animations for block reordering.

---

## Security Considerations

- All builder APIs require authenticated session (`requireAuth`).
- Blocks store structured JSON schemas, not arbitrary executable JavaScript or unsanitized script tags.
- Slugs are validated with lowercase regex.

---

## Acceptance Criteria

- [ ] `pages` and `page_blocks` tables migrated into Neon PostgreSQL.
- [ ] Administrator can create a new page and open the visual builder.
- [ ] Blocks can be added from the palette to the page.
- [ ] Blocks can be reordered via drag-and-drop or up/down controls.
- [ ] Editing block properties in the inspector immediately updates the canvas preview.
- [ ] Saving draft or publishing stores blocks and page metadata to the database.
- [ ] `pnpm --filter admin build` and all type checks pass.

---

## Tests and Checks

1. **Migration Check:** Run `pnpm --filter api db:migrate` and verify tables in Neon.
2. **Page List Check:** Navigate to `/pages` and verify pages table.
3. **Builder Check:** Open Home page builder at `/pages/:id/builder`.
4. **Drag & Drop Check:** Reorder blocks (e.g. move Stats block above Hero block) and save. Verify order persists upon page reload.
5. **Inspector Check:** Edit Hero title to "Paul Augustine Owoicho — Senior Engineer" and verify real-time canvas preview.

