# Prompt 007 — Revisions & Publishing Workflows

## Objective

Implement a revision tracking and publishing workflow for CMS content in the Paul Augustine Owoicho Portfolio platform. This ensures every major content change (on Pages, Projects, and Blog) creates an immutable snapshot revision, allowing administrators to inspect history, compare changes, and safely restore previous versions without losing auditability.

---

## Scope

### Backend (`apps/api`)

1. **Database Schema (`apps/api/src/db/schema.ts`)**
   - `content_revisions` table:
     - `id` (varchar/uuid PK)
     - `entityType` (varchar, not null) — e.g. `'page'`, `'project'`
     - `entityId` (varchar, not null) — foreign reference to entity
     - `versionNumber` (integer, not null)
     - `title` (varchar, nullable) — human-readable revision label or snapshot title
     - `snapshot` (jsonb, not null) — complete JSON representation of the entity and its relations at revision time
     - `changeSummary` (text, nullable) — optional summary of what changed
     - `authorId` (varchar, not null) — references `users.id`
     - `createdAt` (timestamp, not null)
   - Add relations for `content_revisions` to `users`.
   - Indexes on `(entityType, entityId)` and `createdAt`.

2. **Audit Logs Table (`audit_logs`)**
   - Record admin actions (login, create, update, publish, restore revision, delete).
   - Fields: `id`, `userId`, `action`, `entityType`, `entityId`, `details` (jsonb), `ipAddress`, `createdAt`.

3. **Revisions Service / Helper (`apps/api/src/services/revisions.ts`)**
   - `createRevision({ entityType, entityId, snapshot, authorId, changeSummary, title })`
   - Automatically increments version number per entity.
   - Cleans old revisions beyond limit (e.g. keep latest 20 revisions).

4. **API Routes (`apps/api/src/routes/revisions.ts`)**
   - `GET /api/v1/revisions/:entityType/:entityId` — list revisions for an entity with metadata.
   - `GET /api/v1/revisions/:id` — get full snapshot of a specific revision.
   - `POST /api/v1/revisions/:id/restore` — restore entity to this revision state (creates a new revision representing the restore action).
   - `GET /api/v1/audit-logs` — list system activity logs with pagination and filters.

5. **Entity Publishing & Revision Integration**
   - Hook into `PUT /api/v1/pages/:id` and `PUT /api/v1/pages/:id/blocks` to automatically create a revision when saved or published.
   - Hook into `PUT /api/v1/projects/:id` to record revisions.

---

### Shared Packages

6. **`packages/types`**
   - `ContentRevision` interface.
   - `AuditLog` interface.
   - `RevisionDiff` type for comparing changes.

7. **`packages/validation`**
   - `RestoreRevisionSchema`, `AuditLogQuerySchema`.

---

### Frontend (`apps/admin`)

8. **Revision Drawer / History Modal (`apps/admin/src/components/revisions/RevisionHistoryDrawer.tsx`)**
   - Accessible from the Page Builder top bar and Content editors.
   - Lists revisions chronologically with version number, author, timestamp, and publish status.
   - Shows diff / preview comparison between selected revision and current state.
   - "Restore this Version" button with confirmation.

9. **Audit Logs Page (`apps/admin/src/pages/AuditLogsPage.tsx`)**
   - Replace `/logs` placeholder in Admin.
   - Filterable table: action type, user, date range, entity type.
   - JSON viewer for audit detail inspection.

---

## Files Affected

```
apps/api/
  src/db/schema.ts
  src/services/revisions.ts
  src/routes/revisions.ts
  src/routes/pages.ts
  src/routes/projects.ts
  src/index.ts

apps/admin/
  src/components/revisions/RevisionHistoryDrawer.tsx
  src/pages/PageBuilderPage.tsx (add History / Revisions button)
  src/pages/AuditLogsPage.tsx
  src/App.tsx

packages/types/src/index.ts
packages/validation/src/index.ts
drizzle/ (new migration)
```

---

## Acceptance Criteria

- [ ] Saving or publishing a page creates a new entry in `content_revisions`.
- [ ] Administrators can view the history of revisions on any page in the Page Builder.
- [ ] Administrators can compare a previous revision snapshot with the current content.
- [ ] Restoring a revision restores the page blocks and metadata, and records a new revision.
- [ ] All administrative actions are recorded in `audit_logs`.
- [ ] Audit Logs page at `/logs` displays timestamped system activities.
- [ ] `pnpm --filter api type-check` passes with 0 errors.
- [ ] `pnpm --filter admin type-check` and `build` succeed.

