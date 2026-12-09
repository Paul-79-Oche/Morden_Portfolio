# Prompt 006 — Media Library (Cloudinary Integration)

## Objective

Build a fully functional Media Library inside the Admin CMS, backed by Cloudinary for storage and delivery. Administrators must be able to upload, browse, search, filter, preview, organise, and select media assets from any content editor in the platform. The experience must feel similar to the WordPress Media Library.

---

## Scope

### Backend (apps/api)

1. **Cloudinary configuration**
   - Install `cloudinary` SDK.
   - Create `src/lib/cloudinary.ts` that initialises the SDK from environment variables (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).
   - Add these three variables to `apps/api/.env.example`.

2. **Database schema additions** (`apps/api/src/db/schema.ts`)
   - `media_folders` table:
     - `id` (uuid PK)
     - `name` (text, not null)
     - `slug` (text, not null, unique)
     - `parentId` (uuid FK self-referencing, nullable)
     - `createdAt`, `updatedAt`
   - `media_assets` table:
     - `id` (uuid PK)
     - `folderId` (uuid FK → `media_folders`, nullable)
     - `cloudinaryPublicId` (text, not null, unique) — Cloudinary public ID
     - `cloudinaryUrl` (text, not null) — secure delivery URL
     - `format` (text, not null) — file extension (jpg, png, pdf, mp4, …)
     - `resourceType` (text, not null) — `image`, `video`, `raw`
     - `originalFilename` (text, not null)
     - `displayName` (text, nullable) — admin-editable friendly name
     - `altText` (text, nullable)
     - `caption` (text, nullable)
     - `description` (text, nullable)
     - `width` (integer, nullable)
     - `height` (integer, nullable)
     - `bytes` (integer, not null) — file size in bytes
     - `tags` (jsonb, not null, default `[]`) — Cloudinary tag list
     - `createdAt`, `updatedAt`
   - Generate and apply migration with `db:generate` then `db:migrate`.

3. **API routes** (`apps/api/src/routes/media.ts`)
   - `POST /api/v1/media/upload`
     - Accept `multipart/form-data` with one or more files and optional `folderId`.
     - Upload each file to Cloudinary using unsigned or server-signed upload.
     - Store the returned metadata in `media_assets`.
     - Return the created asset records.
   - `GET /api/v1/media/assets`
     - Query params: `page`, `perPage` (default 30), `folderId`, `resourceType`, `search` (searches `displayName`, `originalFilename`, `altText`).
     - Returns paginated list.
   - `GET /api/v1/media/assets/:id` — single asset with full metadata.
   - `PUT /api/v1/media/assets/:id` — update `displayName`, `altText`, `caption`, `description`, `folderId`.
   - `DELETE /api/v1/media/assets/:id` — delete from Cloudinary AND database.
   - `GET /api/v1/media/folders` — list all folders (flat, with parentId).
   - `POST /api/v1/media/folders` — create folder.
   - `DELETE /api/v1/media/folders/:id` — delete folder (only if empty).
   - Register routes in `apps/api/src/index.ts`.

4. **Multipart support**
   - Install `@fastify/multipart`.
   - Register it on the Fastify instance before media routes.

5. **Validation** (`packages/validation/src/index.ts`)
   - `CreateFolderSchema` — `{ name: string }`.
   - `UpdateMediaAssetSchema` — partial `{ displayName, altText, caption, description, folderId }`.

6. **Types** (`packages/types/src/index.ts`)
   - `MediaFolder` interface.
   - `MediaAsset` interface.
   - `MediaResourceType = 'image' | 'video' | 'raw'`.

---

### Frontend (apps/admin)

7. **MediaLibraryPage** (`apps/admin/src/pages/MediaLibraryPage.tsx`)
   - Replace the `/media` placeholder with a real Media Library page.
   - Layout:
     - **Left sidebar (220px):** Folder tree. "All Media" root item. Folder list with indent for nested. "+ New Folder" button.
     - **Main area:**
       - Top bar: search input, resource type filter tabs (All / Images / Videos / Documents), upload button.
       - **Grid view:** responsive CSS grid of asset cards. Each card shows thumbnail (image) or icon (video/document), filename, file size badge.
       - **List view toggle** (optional nice-to-have, but grid is required).
       - Infinite scroll or pagination (page-based is acceptable).
       - Upload dropzone: clicking Upload button OR dragging files onto the grid opens a multi-file uploader. Show per-file progress using XHR or fetch.
   - Clicking an asset card opens an **Asset Detail Drawer/Panel** on the right (or a modal) showing:
     - Large preview (image) or icon + filename (video/doc).
     - Editable fields: Display Name, Alt Text, Caption, Description.
     - File info: format, dimensions, size, Cloudinary public ID, upload date.
     - "Copy URL" button.
     - "Delete" button (with confirm).
     - "Save changes" button.
   - Use TanStack Query for all fetches and mutations.

8. **MediaPickerModal** (`apps/admin/src/components/media/MediaPickerModal.tsx`)
   - Reusable modal component that wraps the media library in selection mode.
   - Props: `open: boolean`, `onClose: () => void`, `onSelect: (asset: MediaAsset) => void`, `accept?: MediaResourceType[]`.
   - Used by other editors (e.g., Featured Image picker on pages/projects).

9. **`App.tsx` update**
   - Replace `/media` placeholder with `<MediaLibraryPage />`.

10. **Types and validation** packages updated as described above.

---

## Files Likely Affected

```
apps/api/
  src/db/schema.ts              (new tables)
  src/db/migrate.ts             (unchanged, re-run)
  src/lib/cloudinary.ts         (new)
  src/routes/media.ts           (new)
  src/index.ts                  (register multipart + media routes)
  .env.example                  (new Cloudinary vars)
  package.json                  (cloudinary, @fastify/multipart)

apps/admin/
  src/pages/MediaLibraryPage.tsx         (new)
  src/components/media/MediaPickerModal.tsx (new)
  src/App.tsx                            (update /media route)
  package.json                           (no new deps expected)

packages/types/src/index.ts             (MediaFolder, MediaAsset interfaces)
packages/validation/src/index.ts        (CreateFolderSchema, UpdateMediaAssetSchema)

drizzle/                        (new migration file)
```

---

## Data Changes

Two new tables: `media_folders` and `media_assets`.

One new migration file generated by `drizzle-kit generate`.

Migration applied via `apps/api/src/db/migrate.ts` (`pnpm --filter api db:migrate`).

---

## API Changes

New route prefix: `/api/v1/media/*`

```
POST   /api/v1/media/upload
GET    /api/v1/media/assets
GET    /api/v1/media/assets/:id
PUT    /api/v1/media/assets/:id
DELETE /api/v1/media/assets/:id
GET    /api/v1/media/folders
POST   /api/v1/media/folders
DELETE /api/v1/media/folders/:id
```

All routes require an authenticated session (existing `requireAuth` hook).

---

## UI Changes

- `/media` route: replace `PlaceholderPage` with `MediaLibraryPage`.
- New `MediaPickerModal` component available for reuse from any editor.

---

## Environment Variables Required

Add to `apps/api/.env` (user must supply values):

```
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

> Do NOT commit real credentials. Add to `.env.example` with empty values.

---

## Security Considerations

- All media routes require `requireAuth` (admin-only).
- File upload must validate MIME type and enforce a maximum file size (default 50 MB). Reject unsupported types server-side.
- Cloudinary credentials are server-side only — never exposed to the browser.
- Delete operation: verify asset exists in DB before calling Cloudinary delete; delete from Cloudinary first, then from DB.
- Folder delete: only allowed when folder has no assets (return 409 Conflict otherwise).

---

## Acceptance Criteria

- [ ] Admin can upload one or more files (images, PDFs, videos) from the Media Library page.
- [ ] Uploaded assets appear in the grid immediately after upload.
- [ ] Admin can search assets by name.
- [ ] Admin can filter by resource type (image / video / document).
- [ ] Admin can click an asset to view and edit its metadata (alt text, display name, caption).
- [ ] Admin can copy the Cloudinary delivery URL.
- [ ] Admin can delete an asset (with confirmation). Asset is removed from Cloudinary and from the database.
- [ ] Admin can create a folder and move assets into it.
- [ ] `MediaPickerModal` renders correctly and calls `onSelect` with the chosen asset.
- [ ] `pnpm --filter api type-check` → 0 errors.
- [ ] `pnpm --filter admin type-check` → 0 errors.
- [ ] `pnpm --filter admin build` → succeeds.

---

## Tests / Checks

```bash
# Type-check API
pnpm --filter api type-check

# Type-check Admin
pnpm --filter admin type-check

# Production build
pnpm --filter admin build
```

Manual test steps:

1. Open `http://localhost:5173/media`.
2. Upload a PNG image → verify it appears in the grid.
3. Click the image → verify the detail panel opens with metadata.
4. Edit Alt Text → click Save → verify it persists on refresh.
5. Click "Copy URL" → verify the Cloudinary URL is in clipboard.
6. Delete the image → verify it disappears from the grid.
7. Create a folder named "Projects" → verify it appears in the sidebar.

---

*Prompt prepared: 2026-11-02*
*Next in sequence: Prompt 007 — Revisions & Publishing*

