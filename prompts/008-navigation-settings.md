# Prompt 008 — Navigation Menus, Global Site Settings & Theme Editor

## Objective

Build the administrative interfaces and APIs to manage site-wide navigation menus, global portfolio settings (site name, tagline, branding logo/favicon, contact details, social links, resume/CV download URL), site profile (Paul Augustine Owoicho bio & availability), and the Theme Editor (customizing brand and theme colors safely without touching code).

---

## Scope

### Backend (`apps/api`)

1. **Database Schema Additions (`apps/api/src/db/schema.ts`)**
   - `menus` & `menu_items` tables:
     - `menus`: `id`, `name`, `location` (e.g. `'header'`, `'footer'`, `'mobile'`), `createdAt`, `updatedAt`
     - `menu_items`: `id`, `menuId`, `label`, `url`, `target` (`'_self'` | `'_blank'`), `orderIndex`, `parentId`, `isVisible`, `createdAt`, `updatedAt`
   - `site_settings` table:
     - Single-row key-value or structured row: `id`, `siteName`, `tagline`, `logoUrl`, `faviconUrl`, `footerText`, `maintenanceMode`, `contactEmail`, `contactPhone`, `contactLocation`, `resumeUrl`, `socialLinks` (jsonb array), `updatedAt`
   - `theme_settings` table:
     - `id`, `primaryColor`, `primaryDarkColor`, `accentColor`, `highlightColor`, `lightBg`, `lightSurface`, `lightText`, `lightBorder`, `darkBg`, `darkSurface`, `darkText`, `darkBorder`, `borderRadius`, `updatedAt`
   - Relational definitions and export.

2. **API Routes**
   - `menus.ts`:
     - `GET /api/v1/menus` & `GET /api/v1/menus/:location`
     - `POST /api/v1/menus` & `PUT /api/v1/menus/:id/items` (batch reorder/upsert)
     - `DELETE /api/v1/menus/:id`
   - `settings.ts`:
     - `GET /api/v1/settings` & `PUT /api/v1/settings`
     - `GET /api/v1/settings/theme` & `PUT /api/v1/settings/theme`
     - `GET /api/v1/settings/profile` & `PUT /api/v1/settings/profile`

3. **Audit Logging Integration**
   - Record audit logs on settings or menu updates.

---

### Shared Packages

4. **`packages/types`**
   - `Menu`, `MenuItem`, `SiteSettings`, `ThemeSettings`, `SocialLink`.

5. **`packages/validation`**
   - `MenuSchema`, `MenuItemSchema`, `SiteSettingsSchema`, `ThemeSettingsSchema`.

---

### Frontend (`apps/admin`)

6. **Menus Management (`apps/admin/src/pages/MenusPage.tsx`)**
   - Replace `/menus` placeholder.
   - Header, Footer, and Mobile menu tabs.
   - Sortable list of menu items with label, URL, target (`_self` / `_blank`), visibility toggle, and delete.
   - "Add Menu Item" button and drag-to-reorder support.

7. **Global Settings Page (`apps/admin/src/pages/SettingsPage.tsx`)**
   - Replace `/settings` placeholder.
   - General site identity: Site Title, Tagline, Logo picker, Favicon picker, Footer copyright text.
   - Contact & Socials: Email, Phone, Location, Social Profiles (GitHub, LinkedIn, Twitter/X, etc.).
   - Resume / CV download file URL (with MediaPicker integration).

8. **Theme Editor Page (`apps/admin/src/pages/ThemeEditorPage.tsx`)**
   - Replace `/theme` placeholder.
   - Interactive visual theme editor with color pickers for brand tokens:
     - Primary, Primary Dark, Accent, Highlight
     - Light theme (Background, Surface, Text, Border)
     - Dark theme (Background, Surface, Text, Border)
     - Border Radius options
   - Live preview card reflecting selected color palette in real time.
   - "Reset to Defaults" button and "Save Theme" button.

9. **`App.tsx` Routing**
   - Link `/menus` to `MenusPage`, `/settings` to `SettingsPage`, and `/theme` to `ThemeEditorPage`.

---

## Acceptance Criteria

- [ ] Administrators can create and reorder menu items for header and footer navigation.
- [ ] Global settings (site title, tagline, logo, contact information, resume URL) persist in the database and can be edited.
- [ ] Theme Editor allows safe customization of brand colors with real-time preview and persists theme settings.
- [ ] `pnpm --filter api type-check` passes with 0 errors.
- [ ] `pnpm --filter admin type-check` and `build` succeed with 0 errors.

