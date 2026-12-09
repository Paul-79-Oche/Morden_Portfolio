# Verification Runbook — Paul Augustine Owoicho Portfolio CMS

This runbook outlines comprehensive, step-by-step verification flows to validate the entire platform across the **Admin CMS (Stage 1)** and the **Public Frontend (Stage 2)**.

---

## 1. Environment & Services Startup

### 1.1 Prerequisites
Ensure the environment configuration is populated in `apps/api/.env`:
- `DATABASE_URL` (Neon PostgreSQL)
- `SESSION_SECRET`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `PORT=4000`

### 1.2 Starting All Applications
```bash
# In the workspace root:
pnpm dev
```
Or start each service in separate terminals:
```bash
pnpm dev:api    # http://localhost:4000 (Fastify API)
pnpm dev:admin  # http://localhost:5173 (React Admin CMS)
pnpm dev:web    # http://localhost:5174 (React Public Frontend)
```

---

## 2. API Verification

| Test Case | Request | Expected Result |
|---|---|---|
| **Health Check** | `GET http://localhost:4000/health` | Status 200, `{ status: "ok", version: "0.0.1", timestamp: "..." }` |
| **API Root** | `GET http://localhost:4000/` | Status 200, API information payload |
| **Swagger UI** | `GET http://localhost:4000/docs` | Interactive Swagger UI loaded with all route tags |
| **OpenAPI Spec** | `GET http://localhost:4000/api/v1/openapi.json` | Valid OpenAPI 3.0 JSON specification |
| **Public Bootstrap** | `GET http://localhost:4000/api/v1/public/bootstrap` | Returns `siteSettings`, `profile`, `theme`, `seo`, and `menus` |

---

## 3. Admin CMS Verification (Port 5173)

### 3.1 Authentication & Protection
1. Navigate to `http://localhost:5173/`.
2. Verify unauthenticated users are redirected to `/login`.
3. Enter credentials and click **Sign In**.
4. Verify redirection to the administrative Dashboard (`/`).
5. Open browser cookies and verify the `session_id` HTTP-only signed cookie exists.

### 3.2 Content Management CRUD
Verify each module under the Content group:
1. **Projects (`/projects`)**: Create a project, assign categories/technologies, change status to `published`. Verify case study fields (Challenge, Solution, Results) save properly.
2. **Services (`/services`)**: Add a service, set display order, verify status toggle.
3. **Skills (`/skills`)**: Add technical skills, group under a category. Verify no fake percentages are shown.
4. **Experience (`/experience`)**: Add an engineering role with start date, end date, achievements, and technologies.
5. **Education & Certifications (`/education`, `/certifications`)**: Add degrees and professional credentials with credential IDs.
6. **Testimonials (`/testimonials`)**: Add an endorsement (quote, author, company, photo URL).

### 3.3 Page Builder (`/pages`)
1. Navigate to `/pages` and select a page or create a new one.
2. Click **Open Page Builder** to launch the full-screen canvas.
3. Add blocks: `Hero`, `Stats`, `About`, `Projects`, `Services`, `Skills`, `Experience`, `Testimonials`, `Contact CTA`.
4. Reorder blocks using the drag handles or arrow controls.
5. Toggle visibility of any block and verify it hides on canvas.
6. Click **Save Draft** and verify revision snapshot is saved.
7. Click **Preview** to generate a short-lived HMAC preview token and view unpublished draft state.
8. Click **Publish** to transition page status to `published`.

### 3.4 Media Library (`/media`)
1. Navigate to `/media`.
2. Create a folder (e.g., `projects` or `avatars`).
3. Upload an image to Cloudinary via drag-and-drop or file picker.
4. Verify thumbnail preview, dimensions, file size, and Cloudinary public ID.
5. Open any content editor and use the **MediaPickerModal** to select the uploaded asset.

### 3.5 Menus & Site Settings (`/menus`, `/settings`, `/profile`, `/seo`)
1. **Menus (`/menus`)**: Configure `header` and `footer` navigation menus with sortable items.
2. **Settings (`/settings`)**: Update site name, tagline, and footer text.
3. **Profile (`/profile`)**: Update Paul's bio, location, email, and social links.
4. **SEO (`/seo`)**: Update meta title template, default description, canonical URL, and inspect live Google SERP snippet preview.

### 3.6 Theme Editor (`/theme`)
1. Navigate to `/theme`.
2. Adjust primary color, dark background, or border radius.
3. Observe live token preview card update instantly.
4. Click **Save Theme**.
5. Switch between light and dark themes using the top-bar theme toggle.

### 3.7 Contact Inbox (`/inquiries`)
1. Navigate to `/inquiries`.
2. Inspect inbound contact messages with filter tabs (`All`, `Unread`, `Starred`, `Archived`).
3. Click a message to open detail drawer and verify auto-mark-as-read.
4. Toggle star icon and verify persistence.
5. Click **Reply via Email** to open native `mailto:` client with subject pre-filled.

---

## 4. Public Frontend Verification (Port 5174)

### 4.1 Homepage (`/`)
1. Navigate to `http://localhost:5174/`.
2. Verify page layout renders:
   - Sticky header with dynamic site name and header navigation links.
   - Dynamic block canvas populated from published CMS blocks (or fallback blocks if empty).
   - `#contact` section with interactive contact form and contact details card.
   - Dynamic footer with social profile icons and copyright year.
3. Verify CSS custom properties reflect the colors saved in the Theme Editor.

### 4.2 Projects Directory & Case Study (`/projects`, `/projects/:slug`)
1. Navigate to `/projects`.
2. Verify published projects appear in a responsive 3-column card grid.
3. Test category filter pills (`All Projects`, and category names).
4. Click any project card to open `/projects/:slug`.
5. Verify detail page displays:
   - Metadata bar (Role, Client, Timeline, Demo/Code links).
   - Featured image with `loading="lazy"`.
   - Challenge, Architecture & Solution, Results, and Tech Stack chips.

### 4.3 Engineering Blog (`/blog`, `/blog/:slug`)
1. Navigate to `/blog`.
2. Test live keyword search input (matches title, excerpt, and tags).
3. Test category filter pills.
4. Click an article card to open `/blog/:slug`.
5. On the article detail page:
   - Verify reading progress bar at top of viewport smoothly advances on scroll.
   - Verify Table of Contents sticky sidebar tracks active heading via `IntersectionObserver`.
   - Click a heading in the TOC to verify smooth anchor scroll.
   - In code blocks: click **Copy Code** button and verify "Copied!" feedback and clipboard contents.
   - Test social share links (X/Twitter, LinkedIn, Copy Link).
   - Verify Author Signature card displays Paul's bio and social links.
   - Verify Related Articles section recommends contextual posts.
   - Scroll down > 400px and verify floating **Back to Top** button appears and functions.

### 4.4 Contact Form (`/contact` and `/#contact`)
1. Navigate to `/contact`.
2. Verify validation errors display if submitting empty inputs.
3. Fill in Name, valid Email, Subject, and Message (> 5 chars).
4. Submit form: verify loading spinner appears during transit.
5. Verify success state displays checkmark animation and confirmation message.
6. Check Admin CMS at `http://localhost:5173/inquiries` to verify the message appears as `unread`.

### 4.5 Performance & SEO
1. Open browser DevTools Network tab on `/`.
2. Verify initial JS download is minimal (< 5 kB entry chunk) and pages load dynamically via `React.lazy`.
3. Inspect `<head>` elements in DOM:
   - `<title>` matches CMS template.
   - `<meta name="description">` matches page description or default.
   - `<meta name="robots">` matches CMS settings.
   - `<link rel="canonical">` matches canonical URL.
   - `<meta property="og:*">` and `<meta name="twitter:*">` tags are present and populated.

---

## 5. Automated Health & Build Check Commands

Run all verification scripts from workspace root:
```bash
# Type-check entire monorepo (7 packages in parallel)
pnpm type-check

# Production build across all applications
pnpm build
```

Expected result: 0 errors across all packages.

