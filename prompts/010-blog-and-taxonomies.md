# Prompt 010 — Blog Engine, Articles, Categories & Tags

## 1. Objective
Implement the complete CMS blogging system, including rich technical article authoring, blog taxonomy management (categories and tags), publication states (draft/published/archived), reading-time calculation, and featured images for Paul Augustine Owoicho's technical brand.

## 2. Scope
- **Data Model:**
  - `blog_categories` table: id, name, slug, description, display_order, timestamps.
  - `blog_tags` table: id, name, slug, timestamps.
  - `blog_posts` table: id, title, slug, excerpt, content (markdown/rich text), featured_image, category_id, status (draft/published/archived), published_at, reading_time_minutes, seo_title, seo_description, author_id, timestamps.
  - `blog_post_tags` junction table: post_id, tag_id.
- **Validation:**
  - `BlogCategorySchema`, `BlogTagSchema`, `BlogPostSchema`, and `BlogQuerySchema` in `@portfolio/validation`.
- **API Endpoints (`apps/api/src/routes/blog.ts`):**
  - Categories: `GET /api/v1/blog/categories`, `POST`, `PUT /:id`, `DELETE /:id`.
  - Tags: `GET /api/v1/blog/tags`, `POST`, `DELETE /:id`.
  - Posts: `GET /api/v1/blog/posts` (with search, status filter, category filter, tag filter, pagination), `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id`.
  - Auto-record content revisions on save/publish, and audit log entries.
- **Admin UI:**
  - `BlogPostsPage.tsx`: Data table with search, category/status filters, published date, author, quick actions.
  - `BlogPostEditorPage.tsx`: Full-featured article editor with title, slug generator, markdown editor/live preview, featured image picker, category selector, tags input, reading time estimator, SEO panel, and revision drawer.
  - `BlogTaxonomyPage.tsx`: Tabbed management interface for Blog Categories and Tags.
  - Replace `<PlaceholderPage title="Blog Articles" />` and `<PlaceholderPage title="Categories & Taxonomy" />` in `App.tsx`.

## 3. Files & Modules Likely Affected
- `apps/api/src/db/schema.ts`
- `packages/types/src/index.ts`
- `packages/validation/src/index.ts`
- `apps/api/src/routes/blog.ts`
- `apps/api/src/index.ts`
- `apps/admin/src/pages/BlogPostsPage.tsx`
- `apps/admin/src/pages/BlogPostEditorPage.tsx`
- `apps/admin/src/pages/BlogTaxonomyPage.tsx`
- `apps/admin/src/App.tsx`

## 4. Acceptance Criteria
- [ ] Admin can create, edit, save draft, and publish technical articles.
- [ ] Admin can organize articles with categories and multi-select tags.
- [ ] Reading time is automatically estimated from word count.
- [ ] Media picker works seamlessly for article featured images.
- [ ] Content revisions are automatically stored on save/publish.
- [ ] Full type-safety across API and Admin with 0 compiler errors.

## 5. Tests & Verification
- `pnpm --filter api type-check` (0 errors)
- `pnpm --filter admin type-check` (0 errors)
- `pnpm --filter admin build` (clean bundle)

