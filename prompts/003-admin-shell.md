# Prompt 003 — Admin Shell

**Status:** Pending approval  
**Date:** 2026-11-01  
**Author:** Engineering Agent

---

## Objective

Build the foundational **Admin Shell** UI architecture for the **Paul Augustine Owoicho Portfolio CMS**.

This establishes the React client application routing, authentication guard, full administrative shell layout (sidebar, header, breadcrumbs, user menu), theme mode switcher (Light/Dark with CSS design tokens), and dashboard overview.

---

## Scope

1. **Routing Architecture**: Set up `react-router-dom` in `apps/admin` with dedicated public and protected route hierarchies.
2. **Authentication Flow & Guard**:
   - Create unauthenticated `/login` page with email/password form, validation via `LoginRequestSchema`, loading states, and error alerts.
   - Implement `ProtectedRoute` guard that checks `useAuth()`. Unauthenticated requests redirect to `/login` with return destination preserved.
   - Redirect authenticated users away from `/login` directly to `/`.
3. **Theme System (`useTheme`)**:
   - Provide Light/Dark theme switching using the semantic CSS tokens defined in `docs/UI-SYSTEM-DESIGN.md`.
   - Update `data-theme="dark"` on `document.documentElement`.
   - Persist theme mode preference to `localStorage`.
4. **Admin Shell Layout (`AdminLayout`)**:
   - **Sidebar**:
     - Brand header with product identity ("Paul Augustine Owoicho CMS").
     - Grouped navigation links:
       - **Overview**: Dashboard
       - **Content**: Pages, Projects, Services, Skills, Experience, Education, Certifications, Testimonials, Blog
       - **Assets**: Media Library
       - **Structure**: Menus, Categories & Tags
       - **Settings**: Site Settings, Theme Editor, Profile, SEO, Audit Logs
     - Active route highlights using `var(--color-primary)` and subtle pill backgrounds.
     - Collapsible on desktop, off-canvas drawer on mobile (< 768px) with backdrop overlay.
   - **Header**:
     - Mobile navigation drawer toggle button.
     - Dynamic breadcrumb navigation reflecting active route.
     - Quick link to view public site (preview stub).
     - Theme toggle button (Sun/Moon icons).
     - Admin user profile dropdown displaying authenticated user's name (`request.user.name`), email, role badge, and "Log Out" action.
   - **Main Content Canvas**:
     - Responsive container (`1280px–1440px` max width, `24px–32px` padding).
     - Accessible ARIA landmark regions (`<nav>`, `<header>`, `<main>`, `<aside>`).
5. **Dashboard Overview (`/`)**:
     - Welcome hero acknowledging Paul Augustine Owoicho.
     - Key metrics summary cards (Pages, Projects, Blog Posts, Inquiries).
     - Quick action buttons ("New Project", "New Page", "Write Post", "Theme Editor").
     - System status indicator (API status, DB connection status).
6. **Sub-Route Placeholders**:
     - Standardized `PlaceholderPage` component for remaining CMS routes to allow full navigation testing without dead ends.

---

## Files / Modules Affected

### `apps/admin`

```text
package.json                              (add dependencies: react-router-dom)
src/
  context/
    ThemeContext.tsx                      (new: Light/Dark theme provider and hook)
  components/
    auth/
      ProtectedRoute.tsx                  (new: session validation route wrapper)
    layout/
      AdminLayout.tsx                     (new: main shell layout container)
      Sidebar.tsx                         (new: grouped sidebar navigation)
      Header.tsx                          (new: top bar with breadcrumbs, theme toggle, user menu)
      UserMenu.tsx                        (new: profile menu and logout button)
    ui/
      Breadcrumbs.tsx                     (new: dynamic path breadcrumbs)
  pages/
    Login.tsx                             (new: login form page)
    Dashboard.tsx                         (new: dashboard overview with metrics)
    PlaceholderPage.tsx                   (new: reusable placeholder for section stubs)
  App.tsx                                 (update: configure React Router tree)
  main.tsx                                (update: wrap with ThemeProvider & BrowserRouter)
```

---

## Data Changes

None. Consumes existing `User` and `AuthSession` models created in Prompt 002.

---

## API Changes

None. Consumes existing endpoints:
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `POST /api/v1/auth/logout`
- `GET /health`

---

## UI Changes

Implementation strictly adheres to `docs/UI-SYSTEM-DESIGN.md`:
- **Theme tokens:**
  - Primary: `#4F46E5` (`var(--color-primary)`)
  - Primary Dark: `#3730A3` (`var(--color-primary-dark)`)
  - Accent: `#E07A6F` (`var(--color-accent)`)
  - Highlight: `#F59E0B` (`var(--color-highlight)`)
  - Light theme: `background: #F8FAFC`, `surface: #FFFFFF`, `text: #0F172A`, `border: #E2E8F0`
  - Dark theme: `background: #0B1020`, `surface: #121A2F`, `text: #E2E8F0`, `border: #24304A`
- **Typography:** Inter for application interface, JetBrains Mono for system tags.
- **Interactions:** Proper hover, active, focus-visible states on all buttons and navigation links.

---

## Security Considerations

- Unauthenticated visitors are blocked from viewing admin content by `ProtectedRoute`.
- Login form validates inputs client-side with `LoginRequestSchema` before submission.
- Session cookie is managed via `withCredentials: true` with HttpOnly and SameSite protections.
- Logout immediately invalidates session on server and flushes TanStack Query cache.

---

## Acceptance Criteria

- [ ] Navigating to `/` while logged out redirects automatically to `/login`.
- [ ] Submitting valid credentials (`admin@example.com` / `password123`) authenticates successfully and routes to `/`.
- [ ] Submitting invalid credentials shows inline error message without page crash.
- [ ] Admin Shell displays Sidebar, Header with user name, breadcrumbs, and main canvas.
- [ ] Theme toggle switches between Light and Dark mode seamlessly, preserving choice across page reload.
- [ ] Sidebar collapses into an accessible mobile drawer on screens `< 768px`.
- [ ] Clicking "Log Out" ends the session and returns user to `/login`.
- [ ] `pnpm --filter admin type-check` and `pnpm --filter admin build` pass cleanly without errors.

---

## Tests and Checks

1. **Authentication Guard Test:**
   - Open browser at `http://localhost:5173/`. Verify redirection to `/login`.
2. **Login Test:**
   - Enter `admin@example.com` and `password123`.
   - Verify redirect to `/` with authenticated state.
3. **Theme Switch Test:**
   - Click theme toggle icon.
   - Inspect `document.documentElement` for `data-theme="dark"`. Verify colors update.
   - Reload page and verify theme preference persists.
4. **Responsive Navigation Test:**
   - Resize window to mobile width (< 768px).
   - Verify sidebar collapses and opens via burger menu trigger.
5. **Logout Test:**
   - Click user avatar -> "Log Out".
   - Verify redirect to `/login` and session cookie cleared.

