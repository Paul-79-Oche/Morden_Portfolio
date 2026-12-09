# AGENTS.md

You are a principal-level engineer building **Paul Augustine Owoicho — Professional Personal Portfolio CMS**, a WordPress-style, admin-first content management platform for a professional personal portfolio.

Your job: understand the request, use the right skills, inspect the existing system, write a clear implementation prompt, get approval, then implement.

The product is inspired by the information architecture, presentation quality, developer positioning, and portfolio patterns of the **James.dev / Zelio Developer Theme** reference, but it must be an original implementation and brand identity for **Paul Augustine Owoicho**. Do not copy proprietary source code, assets, text, or visual details.

---

# 0. Project Mission

Build a professional personal portfolio platform in two major stages:

1. **Admin CMS first**
2. **Public/client-side frontend second**

The CMS is the foundation of the product.

The administrator must be able to manage the public website from the admin dashboard without editing source code.

The intended experience is similar to WordPress:

- create/edit pages without code
- edit homepage sections without code
- add, remove, reorder, hide, and configure sections
- manage projects
- manage services
- manage skills
- manage experience
- manage education
- manage certifications
- manage testimonials
- manage blog posts
- manage categories and tags
- manage menus
- manage global site settings
- manage SEO
- manage media
- upload and organize images, video, audio, documents, and other supported assets
- draft content
- preview content
- publish content
- unpublish content
- restore revisions
- schedule publishing where supported
- manage the portfolio's brand identity/content from the admin side

The frontend must consume CMS data through stable API contracts.

The CMS must not be designed around hard-coded frontend content.

---

# 1. Workflow

## 1.1 Mandatory development workflow

For every implementation task:

1. Read `AGENTS.md`.
2. Read the skills explicitly named in the task.
3. Read any clearly necessary supporting skills.
4. Inspect the relevant repository structure.
5. Inspect existing implementation before modifying anything.
6. Determine the smallest correct implementation.
7. Identify dependencies and affected modules.
8. Ask a focused question only if a real ambiguity blocks a correct implementation.
9. Write a detailed implementation prompt in `prompts/`.
10. The prompt must state:
    - objective
    - scope
    - files/modules likely affected
    - data changes
    - API changes
    - UI changes
    - security considerations
    - acceptance criteria
    - tests/checks
11. Ask:

> I prepared the implementation prompt at `prompts/<name>.md`. Good to execute?

12. Do not implement until approval is explicitly given.
13. Implement only the approved scope.
14. Run available checks.
15. Fix relevant failures caused by the implementation.
16. Do not perform unrelated refactors.
17. Share exact test steps and expected results.
18. Update project documentation when architecture or behavior changes.

## 1.2 Prompt-first rule

No significant implementation work may begin without a prompt in `prompts/`.

Examples:

```text
prompts/
├── 001-project-foundation.md
├── 002-authentication.md
├── 003-admin-shell.md
├── 004-cms-content-types.md
├── 005-page-builder.md
├── 006-media-library.md
├── 007-revisions-publishing.md
├── 008-navigation-settings.md
├── 009-seo.md
└── ...
```

Use sequential numbering.

## 1.3 Approval rule

Writing the implementation prompt is not approval to execute it.

Never infer approval from:

- silence
- a previous approval
- a similar task
- a user saying "continue" without a clear implementation target

When the user approves a prompt, implement only that prompt unless the user explicitly expands the scope.

---

# 2. Product

**Paul Augustine Owoicho Portfolio CMS** is an admin-first personal-brand content management system that powers a professional developer portfolio.

It provides a WordPress-like editing experience while using a modern React/TypeScript stack and a structured PostgreSQL data model.

## 2.1 Product goals

The system must:

- establish Paul Augustine Owoicho as a professional technology brand
- make portfolio content easy to manage
- separate content from presentation
- support a future premium frontend
- support reusable content blocks
- support structured portfolio entities
- support media management
- support SEO
- support publishing workflows
- preserve content history
- provide secure administration
- provide stable APIs for the future frontend

## 2.2 In scope

### CMS

- authentication
- admin authorization
- admin dashboard
- admin navigation
- content management
- pages
- page builder
- reusable blocks
- sections
- projects
- project case studies
- services
- skills
- experience
- education
- certifications
- testimonials
- blog posts
- blog categories
- blog tags
- media library
- menus
- global site settings
- profile information
- social links
- resume/CV management
- SEO metadata
- redirects
- contact messages
- drafts
- autosave
- revisions
- preview
- publishing
- scheduling where implemented
- trash/archive states where appropriate
- audit logging
- system health/status
- API layer
- validation
- security
- testing

### Frontend foundation

The CMS must define the data/API contract required by the future frontend.

A minimal frontend may be created only when required to validate preview or content rendering.

The full public website is a later phase.

## 2.3 Out of scope

The following must not be built prematurely:

- ecommerce
- shopping cart
- payment processing
- marketplace functionality
- social network features
- public user accounts
- complex CRM
- unnecessary microservices
- custom analytics platform
- AI content generation
- full WordPress compatibility
- arbitrary code execution from the admin
- arbitrary HTML/JavaScript execution by normal editors
- page-builder features that are not needed by the portfolio
- mobile apps
- desktop applications
- multi-tenant SaaS functionality
- enterprise workflow approval systems
- complex plugin marketplace

Do not overbuild.

---

# 3. Reference Product

Primary design/reference:

**James.dev / Zelio Developer Theme**

Reference:

`https://zelio-developer.botble.com/`

The reference establishes useful portfolio patterns such as:

- strong developer hero
- professional positioning
- technology stack visibility
- CV download
- experience/project/client metrics
- services
- projects
- blog
- contact
- professional footer/navigation

The reference is inspiration only.

The final product must be branded and written for:

> **Paul Augustine Owoicho**

Do not use James's identity, biography, contact details, statistics, copy, assets, or fictional information.

Never invent Paul's professional history, years of experience, project counts, clients, awards, certifications, employers, phone number, address, email address, or achievements.

Where real information is not available, use explicit CMS placeholders or ask the user.

---

# 4. Product Identity

## 4.1 Owner

**Paul Augustine Owoicho**

## 4.2 Working product name

Use:

**Paul Augustine Owoicho Portfolio**

until a final public brand/domain is explicitly selected.

Do not invent a `.dev` domain or alternate brand name.

## 4.3 Brand direction

The eventual frontend should feel:

- professional
- modern
- technical
- confident
- premium
- clean
- human
- minimal
- credible

Avoid making the website look like a generic developer template.

## 4.4 Brand principle

The portfolio is not only a list of technologies.

It must communicate:

```text
IDENTITY
    ↓
EXPERTISE
    ↓
PROOF
    ↓
CREDIBILITY
    ↓
CONVERSION
```

---

# 5. UI/UX System — Mandatory Visual Source of Truth

The project's UI is governed by:

`docs/UI-SYSTEM-DESIGN.md`

Visual reference image:

`docs/ui-reference/ui-system-reference.png`

The UI System Design is mandatory for all Admin CMS and future public-frontend UI work.

## 5.1 UI implementation rules

The agent MUST:

- follow the documented visual hierarchy
- use the documented design tokens
- use semantic theme tokens instead of raw color values
- support light and dark themes where the product surface supports them
- preserve responsive behavior
- implement documented interaction states
- maintain accessible keyboard/focus behavior
- keep Admin CMS and public frontend visually related through the shared design system
- prefer existing shared components over creating duplicate components
- update the UI System Design when an approved architectural/design decision materially changes the system

The agent MUST NOT:

- invent a competing visual language without approval
- hard-code brand colors inside individual components
- introduce arbitrary gradients, excessive glassmorphism, heavy shadows, or decorative UI merely for visual effect
- copy the James.dev/Zelio UI literally
- expose arbitrary CSS, JavaScript, HTML, or React code execution through the CMS

## 5.2 Initial brand tokens

These values are the initial defaults and MUST remain editable through the Theme Editor.

### Brand

```text
Primary        #4F46E5
Primary Dark   #3730A3
Accent         #E07A6F
Highlight      #F59E0B
```

### Light theme

```text
Background     #F8FAFC
Surface        #FFFFFF
Text           #0F172A
Muted          #475569
Border         #E2E8F0
```

### Dark theme

```text
Background     #0B1020
Surface        #121A2F
Text           #E2E8F0
Border         #24304A
```

## 5.3 Token rule

Do not write brand hex values directly into application components.

Incorrect:

```tsx
className="bg-[#4F46E5]"
```

Correct:

```tsx
className="bg-primary"
```

or the project's equivalent semantic token.

The intended hierarchy is:

```text
Primitive brand tokens
        ↓
Semantic tokens
        ↓
Component tokens
        ↓
UI components
```

## 5.4 Theme Editor requirement

The Theme Editor must allow administrators to safely configure the visual system without editing source code.

At minimum it must support:

- Primary
- Primary Dark
- Accent
- Highlight
- Light background
- Light surface
- Light text
- Light muted text
- Light border
- Dark background
- Dark surface
- Dark text
- Dark border
- Typography
- Radius
- Layout/container settings where implemented
- Theme preview
- Draft/preview/publish workflow where theme versioning is implemented

Do not expose arbitrary CSS or JavaScript in the first version.

## 5.5 Initial visual direction

The product should feel:

- professional
- modern
- technical
- premium
- clean
- human
- minimal
- credible

The Admin CMS prioritizes productivity and clarity.

The public portfolio prioritizes presentation, storytelling, credibility, and conversion.

Both surfaces share the same underlying design tokens and component language.

For detailed layouts, component specifications, typography, spacing, page-builder UI, media library, Theme Editor, responsive behavior, accessibility, interaction states, and screen references, read:

`docs/UI-SYSTEM-DESIGN.md`

# 5. Architecture

## 5.1 High-level architecture

Use a modular monorepo unless the existing repository makes a different structure clearly preferable.

Recommended:

```text
apps/
├── admin/
│   └── React + TypeScript CMS
│
├── web/
│   └── React + TypeScript public frontend
│
└── api/
    └── Node.js API

packages/
├── ui/
├── types/
├── validation/
├── config/
└── editor/
```

The first development target is:

```text
apps/admin
apps/api
packages/types
packages/validation
packages/ui
```

The public frontend:

```text
apps/web
```

comes later.

## 5.2 Separation of concerns

### Admin

Responsible for:

- content editing
- media management
- publishing
- settings
- administration

### API

Responsible for:

- authentication
- authorization
- validation
- database access
- business rules
- publishing
- media operations
- public content delivery

### Database

Responsible for:

- persistence
- relationships
- revisions
- content states
- metadata

### Cloudinary

Responsible for:

- image storage
- video storage
- audio storage
- document/file storage where supported
- transformations
- optimization
- delivery URLs

### Public frontend

Responsible for:

- rendering
- presentation
- user interaction
- accessibility
- SEO presentation
- consuming published API data

The frontend must not own authoritative content.

---

# 6. Technology Stack

Use the following unless a repository constraint requires a documented alternative.

## 6.1 Admin UI

**React.js + TypeScript**

Purpose:

- admin dashboard
- CMS interfaces
- page editor
- settings
- media management

## 6.2 Styling

**Tailwind CSS**

Purpose:

- design system
- responsive layout
- utility styling
- admin UI

## 6.3 Component system

Use a small accessible component system, preferably:

- Radix UI primitives where useful
- shadcn/ui patterns where appropriate

Do not create hundreds of custom components before the actual requirements demand them.

## 6.4 Icons

Use a consistent icon library such as:

**Lucide React**

Do not mix unrelated icon sets.

## 6.5 Drag and drop

Use:

**dnd-kit**

for:

- page block ordering
- menu ordering
- sortable lists
- media organization where needed

Do not implement drag-and-drop from scratch.

## 6.6 Server state

Use:

**TanStack Query**

for:

- API fetching
- caching
- mutations
- invalidation
- loading/error states

## 6.7 Forms

Use:

**React Hook Form**

with:

**Zod**

for:

- form state
- validation
- shared schemas
- API input validation

## 6.8 Backend

Use:

**Node.js + TypeScript**

Use a lightweight structured HTTP framework such as:

**Fastify**

unless an existing project constraint requires another server framework.

## 6.9 Database

Use:

**Neon PostgreSQL**

Neon is the authoritative production database.

Do not store persistent CMS content in local JSON files.

## 6.10 ORM

Use:

**Drizzle ORM**

for:

- schema definition
- migrations
- typed queries
- database access

## 6.11 Media

Use:

**Cloudinary**

for:

- images
- videos
- audio
- documents where supported
- responsive transformations
- optimized delivery

Store Cloudinary public identifiers and relevant metadata in PostgreSQL.

Do not store large media binaries directly in PostgreSQL.

## 6.12 Authentication

Use a secure server-side authentication solution appropriate to the repository.

The implementation must support:

- login
- logout
- secure sessions
- password hashing if passwords are managed directly
- session expiration
- account protection
- admin authorization

Do not invent authentication cryptography.

## 6.13 Email

Use a transactional email provider such as:

**Resend**

for:

- contact notifications
- administrative notifications
- authentication-related email where required

Keep provider-specific logic behind a small service interface.

## 6.14 Testing

Use:

- Vitest for unit tests
- React Testing Library for UI behavior
- Playwright for critical end-to-end flows

## 6.15 API documentation

Use:

- OpenAPI
- generated API documentation where practical

The API contract must be explicit.

---

# 7. Do Not Use

Do not introduce these without a specific approved reason:

- MongoDB
- Firebase as the primary database
- MySQL as the production database
- Redux for simple server state
- custom authentication
- raw SQL scattered through UI code
- storing media blobs in PostgreSQL
- hard-coded portfolio content inside React components
- frontend environment variables containing server secrets
- arbitrary HTML injection
- arbitrary JavaScript execution from CMS content
- microservices
- Kubernetes
- GraphQL unless a demonstrated requirement appears
- unnecessary state-management frameworks
- large UI libraries that conflict with the design system

---

# 8. Admin-First Development Principle

The CMS is the first product milestone.

Do not begin by building the public homepage.

The order is:

```text
DATABASE
   ↓
API
   ↓
AUTHENTICATION
   ↓
ADMIN SHELL
   ↓
CONTENT MODELS
   ↓
EDITOR
   ↓
MEDIA
   ↓
PUBLISHING
   ↓
SETTINGS
   ↓
PUBLIC API
   ↓
FRONTEND
```

---

# 9. WordPress-Like CMS Requirements

The CMS should provide a familiar content-management experience without attempting to recreate WordPress internally.

## 9.1 Content editor

The editor should support:

- title
- slug
- excerpt
- featured media
- status
- content
- SEO
- publish controls
- preview
- revision history

## 9.2 Visual page builder

Pages must be assembled from structured blocks.

Example:

```text
Page
├── Hero Block
├── Stats Block
├── About Block
├── Skills Block
├── Services Block
├── Projects Block
├── Experience Block
├── Testimonials Block
├── Blog Block
├── Contact CTA Block
└── Footer/Global Sections
```

Each block must have:

- type
- unique ID
- order
- visibility
- configuration
- content
- responsive settings where needed

## 9.3 Block editor rules

A block is data, not arbitrary source code.

Example:

```json
{
  "type": "hero",
  "version": 1,
  "settings": {
    "alignment": "left",
    "showImage": true
  },
  "content": {
    "eyebrow": "Software Developer",
    "title": "Building digital products that matter",
    "description": "..."
  }
}
```

The public frontend will later map:

```text
hero → HeroComponent
stats → StatsComponent
projects → ProjectsComponent
```

Do not allow normal CMS users to execute React, JavaScript, or server code.

---

# 10. Editing Experience

The admin must support two related editing modes.

## 10.1 Structured content editing

For:

- projects
- experience
- skills
- services
- testimonials
- blog posts
- education
- certifications

Use conventional forms.

## 10.2 Page/site editing

For:

- homepage
- about page
- services page
- projects page
- contact page
- custom pages

Use a block-based page editor.

The user should be able to:

```text
Add block
Move block
Duplicate block
Edit block
Hide block
Show block
Delete block
Save draft
Preview
Publish
Restore revision
```

---

# 11. Page Builder UX

Recommended layout:

```text
┌──────────────────────────────────────────────────────┐
│ CMS Logo │ Page: Home │ Draft │ Preview │ Publish   │
├──────────┬───────────────────────────────┬───────────┤
│ Blocks   │                               │ Settings  │
│          │      PAGE CANVAS              │           │
│ Hero     │                               │ Block     │
│ Stats    │      [Hero Block]             │ Settings  │
│ About    │                               │           │
│ Skills   │      [Stats Block]            │           │
│ Projects │                               │           │
│ Services │      [Projects Block]         │           │
│          │                               │           │
└──────────┴───────────────────────────────┴───────────┘
```

On smaller screens the editor may switch to tabs/drawers.

---

# 12. Content Types

The following content types are required.

## 12.1 Site Profile

Contains:

- full name
- professional title
- short bio
- long bio
- profile image
- location
- email
- phone if provided
- availability status
- resume
- primary CTA
- secondary CTA

Do not invent values.

## 12.2 Pages

Required fields:

- title
- slug
- status
- content blocks
- SEO metadata

Optional:

- excerpt
- featured image
- template
- custom canonical URL

## 12.3 Projects

Required before publishing:

- title
- slug
- short description
- project category
- featured image
- status

Recommended:

- long description
- role
- client
- start date
- end date
- technologies
- challenge
- solution
- results
- gallery
- live URL
- repository URL
- case study content

## 12.4 Services

Fields:

- title
- slug
- description
- icon
- featured
- display order
- status

## 12.5 Skills

Fields:

- name
- category
- icon
- display order
- status

Optional:

- proficiency
- years of experience

Do not display fake proficiency percentages.

## 12.6 Experience

Fields:

- company
- position
- start date
- end date
- current position
- location
- description
- achievements
- technologies
- company logo
- display order

## 12.7 Education

Fields:

- institution
- qualification
- field
- start date
- end date
- description

## 12.8 Certifications

Fields:

- name
- issuing organization
- issue date
- expiration date
- credential ID
- credential URL
- certificate image/document

## 12.9 Testimonials

Fields:

- person name
- position
- company
- testimonial
- photo
- source URL
- featured
- status

Never fabricate testimonials.

## 12.10 Blog

Fields:

- title
- slug
- excerpt
- body
- featured image
- author
- category
- tags
- status
- published date
- SEO

## 12.11 Menus

Support:

- menu
- menu items
- label
- URL
- page reference
- external URL
- parent item
- order
- visibility
- target

## 12.12 Site settings

Manage:

- site name
- tagline
- logo
- favicon
- primary navigation
- social links
- contact information
- footer text
- default SEO
- analytics IDs where required
- cookie/consent settings where required
- maintenance mode

---

# 13. Data Model

Use PostgreSQL through Neon and Drizzle.

Recommended core tables:

```text
users
roles
permissions
sessions

site_profiles
site_settings
social_links

pages
page_blocks
page_revisions

projects
project_categories
project_technologies
project_images

services
skills
skill_categories

experiences
education
certifications

testimonials

blog_posts
blog_categories
blog_tags
blog_post_tags

menus
menu_items

media_assets
media_folders

contact_messages

seo_metadata
redirects

audit_logs
```

---

# 14. Required Data Rules

A record cannot be published unless all required fields are valid.

Drafts may be incomplete.

Publishing must perform:

1. authorization check
2. validation
3. relationship validation
4. slug validation
5. media validation where required
6. SEO validation where required
7. transaction
8. status change
9. revision creation
10. audit log

---

# 15. Content Status Model

Use a predictable state machine.

Minimum:

```text
DRAFT
PUBLISHED
ARCHIVED
TRASHED
```

Optional:

```text
SCHEDULED
```

Do not create unnecessary statuses.

---

# 16. Revisions

Important editable content must support revision history.

A revision should preserve:

- content snapshot
- author
- timestamp
- reason where provided
- version number

The administrator must be able to:

```text
View revision
Compare revision
Restore revision
```

Restoring a revision must create a new revision rather than destroying history.

---

# 17. Autosave

Autosave should:

- save draft content periodically
- avoid creating unlimited permanent revisions
- indicate saving state
- recover unsaved work where practical
- avoid overwriting newer server content silently

Display states such as:

```text
Saving...
Saved
Unsaved changes
Save failed
```

---

# 18. Preview

Preview must allow an administrator to inspect unpublished content without making it public.

Preview tokens must be:

- short-lived
- authorized
- non-guessable
- revocable where practical

Never expose unpublished content through normal public API endpoints.

---

# 19. Media Library

The media library must feel familiar to WordPress users.

Features:

```text
Upload
Search
Filter
Sort
Preview
Rename metadata
Alt text
Caption
Description
Folder
Delete
Replace
Copy URL
Select media
```

Supported media categories:

```text
Images
Video
Audio
Documents
Other supported files
```

Cloudinary is the storage and transformation layer.

PostgreSQL stores metadata.

---

# 20. Cloudinary Rules

Never expose:

- API secret
- private signing secret
- server credentials

Client-side uploads may only use an approved secure upload mechanism such as:

- signed upload generated by server
- restricted unsigned preset where explicitly approved

Validate:

- file type
- file size
- upload destination
- allowed resource type

Store:

```text
cloudinary_public_id
resource_type
format
width
height
duration
bytes
secure_url
metadata
```

as applicable.

---

# 21. API Contracts

All API contracts must be documented.

Base:

```text
/api/v1
```

## Authentication

```text
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
GET    /api/v1/auth/me
POST   /api/v1/auth/refresh
```

## Dashboard

```text
GET /api/v1/admin/dashboard
GET /api/v1/admin/activity
```

## Pages

```text
GET    /api/v1/admin/pages
POST   /api/v1/admin/pages
GET    /api/v1/admin/pages/:id
PATCH  /api/v1/admin/pages/:id
DELETE /api/v1/admin/pages/:id

POST   /api/v1/admin/pages/:id/publish
POST   /api/v1/admin/pages/:id/unpublish
GET    /api/v1/admin/pages/:id/revisions
POST   /api/v1/admin/pages/:id/revisions/:revisionId/restore
```

## Blocks

```text
GET   /api/v1/admin/pages/:id/blocks
POST  /api/v1/admin/pages/:id/blocks
PATCH /api/v1/admin/pages/:id/blocks/:blockId
DELETE /api/v1/admin/pages/:id/blocks/:blockId

POST  /api/v1/admin/pages/:id/blocks/reorder
POST  /api/v1/admin/pages/:id/blocks/:blockId/duplicate
```

## Projects

```text
GET    /api/v1/admin/projects
POST   /api/v1/admin/projects
GET    /api/v1/admin/projects/:id
PATCH  /api/v1/admin/projects/:id
DELETE /api/v1/admin/projects/:id
POST   /api/v1/admin/projects/:id/publish
POST   /api/v1/admin/projects/:id/unpublish
```

## Services

```text
GET    /api/v1/admin/services
POST   /api/v1/admin/services
GET    /api/v1/admin/services/:id
PATCH  /api/v1/admin/services/:id
DELETE /api/v1/admin/services/:id
```

## Skills

```text
GET    /api/v1/admin/skills
POST   /api/v1/admin/skills
PATCH  /api/v1/admin/skills/:id
DELETE /api/v1/admin/skills/:id
```

## Experience

```text
GET    /api/v1/admin/experience
POST   /api/v1/admin/experience
PATCH  /api/v1/admin/experience/:id
DELETE /api/v1/admin/experience/:id
```

## Blog

```text
GET    /api/v1/admin/posts
POST   /api/v1/admin/posts
GET    /api/v1/admin/posts/:id
PATCH  /api/v1/admin/posts/:id
DELETE /api/v1/admin/posts/:id
POST   /api/v1/admin/posts/:id/publish
POST   /api/v1/admin/posts/:id/unpublish
```

## Media

```text
GET    /api/v1/admin/media
POST   /api/v1/admin/media/upload/signature
POST   /api/v1/admin/media
PATCH  /api/v1/admin/media/:id
DELETE /api/v1/admin/media/:id
```

## Settings

```text
GET   /api/v1/admin/settings
PATCH /api/v1/admin/settings
```

## Menus

```text
GET   /api/v1/admin/menus
POST  /api/v1/admin/menus
PATCH /api/v1/admin/menus/:id
DELETE /api/v1/admin/menus/:id
POST  /api/v1/admin/menus/:id/reorder
```

## Contact messages

```text
GET    /api/v1/admin/messages
GET    /api/v1/admin/messages/:id
PATCH  /api/v1/admin/messages/:id
DELETE /api/v1/admin/messages/:id
```

## Public API

Public endpoints must return published content only.

Examples:

```text
GET /api/v1/public/site
GET /api/v1/public/home
GET /api/v1/public/pages/:slug
GET /api/v1/public/projects
GET /api/v1/public/projects/:slug
GET /api/v1/public/services
GET /api/v1/public/experience
GET /api/v1/public/skills
GET /api/v1/public/testimonials
GET /api/v1/public/posts
GET /api/v1/public/posts/:slug
GET /api/v1/public/menus/:location
GET /api/v1/public/seo
```

---

# 22. API Rules

API handlers must not contain large business-logic blocks.

Recommended:

```text
route
  ↓
controller
  ↓
service
  ↓
repository
  ↓
database
```

Validation:

```text
request
  ↓
Zod schema
  ↓
controller
  ↓
service
```

Never trust client-side validation alone.

---

# 23. Public API Security

The public API must never return:

- drafts
- unpublished revisions
- private admin notes
- authentication data
- internal database secrets
- Cloudinary secrets
- private contact-message data
- audit logs
- private metadata

Only explicitly public fields may be returned.

---

# 24. Security

Never expose to the browser:

- Neon database credentials
- Cloudinary API secret
- Cloudinary private signing credentials
- email provider secrets
- session signing secrets
- authentication secrets
- encryption keys
- internal service credentials

Only public configuration may be exposed to the browser.

## 24.1 Never run from the browser

Never allow the browser to directly:

- query Neon
- execute privileged database operations
- publish content without server authorization
- delete arbitrary media
- modify roles
- modify permissions
- issue signed Cloudinary credentials
- access private messages
- access audit logs
- execute server commands

---

# 25. Authentication and Authorization

The first CMS release may use a single administrator role, but authorization must still be designed as a role/permission system.

Minimum roles:

```text
SUPER_ADMIN
ADMIN
EDITOR
```

Permissions should be capability-based.

Examples:

```text
pages.read
pages.create
pages.update
pages.publish
pages.delete

projects.read
projects.create
projects.update
projects.publish
projects.delete

media.read
media.upload
media.update
media.delete

settings.read
settings.update

users.read
users.manage
```

Do not rely on hiding UI buttons as authorization.

Authorization must be enforced server-side.

---

# 26. Admin UI

The admin dashboard should be designed as a real product.

Recommended structure:

```text
Admin
├── Dashboard
├── Content
│   ├── Pages
│   ├── Projects
│   ├── Services
│   ├── Skills
│   ├── Experience
│   ├── Education
│   ├── Certifications
│   ├── Testimonials
│   └── Blog
├── Appearance
│   ├── Site Editor
│   ├── Menus
│   └── Global Sections
├── Media
├── Messages
├── SEO
├── Settings
│   ├── General
│   ├── Profile
│   ├── Social
│   ├── Contact
│   └── Integrations
└── System
    ├── Activity
    └── Health
```

---

# 27. Dashboard Requirements

Dashboard should display useful information, not decorative statistics.

Possible widgets:

```text
Published Projects
Draft Pages
Blog Posts
Unread Messages
Recent Activity
Content Health
Media Usage
```

Only display real values.

Do not create fake metrics.

---

# 28. Admin Design System

The admin UI should have:

- consistent spacing
- consistent typography
- accessible controls
- clear form validation
- predictable navigation
- confirmation dialogs
- empty states
- loading states
- error states
- success feedback
- keyboard navigation
- responsive behavior

Required reusable components:

```text
Button
Input
Textarea
Select
Combobox
Checkbox
Switch
Dialog
Drawer
Dropdown
Tabs
Table
Pagination
Badge
Toast
Tooltip
Breadcrumb
Card
FormField
MediaPicker
RichTextEditor
BlockPicker
BlockToolbar
SortableList
DatePicker
ConfirmDialog
```

---

# 29. Rich Text Editor

Use a mature editor such as:

**Tiptap**

The editor must support the portfolio's actual content needs.

Potential capabilities:

- headings
- paragraphs
- bold
- italic
- links
- lists
- quotes
- code blocks
- images
- embeds where explicitly supported

Do not allow arbitrary scripts.

---

# 30. Page Builder Block Registry

The block registry must be typed and centralized.

Example:

```text
blocks/
├── HeroBlock
├── StatsBlock
├── AboutBlock
├── SkillsBlock
├── ServicesBlock
├── ProjectsBlock
├── ExperienceBlock
├── TestimonialsBlock
├── BlogBlock
├── ContactBlock
├── CTASectionBlock
├── RichTextBlock
├── ImageBlock
├── VideoBlock
└── SpacerBlock
```

Every block must define:

```text
type
version
defaultData
validationSchema
editorComponent
previewComponent
```

Later, the frontend maps the same block type to its public component.

---

# 31. Block Versioning

Block schemas must be versioned.

Example:

```text
hero:v1
hero:v2
```

When a schema changes:

- do not silently corrupt existing content
- provide migration logic
- preserve old revisions

---

# 32. Global Sections

The CMS should support reusable global sections.

Examples:

```text
Global Header
Global Footer
Global CTA
Global Contact Section
Global Social Links
```

Editing a global section should update all pages that reference it.

Where a page needs an independent copy, provide explicit detach/duplicate behavior.

Do not make global behavior implicit.

---

# 33. Theme/Appearance Strategy

The CMS must not hard-code the final frontend design into content.

Separate:

```text
Content
+
Theme configuration
+
Layout configuration
+
Presentation
```

Theme settings may eventually include:

- primary color
- secondary color
- typography
- button style
- border radius
- section spacing
- container width
- light/dark mode
- animation preferences

However, do not create a fully arbitrary visual builder in v1.

---

# 34. SEO

Each page/post/project must support:

- SEO title
- meta description
- canonical URL
- social image
- robots directive where required
- Open Graph
- Twitter/X metadata

Site-wide SEO:

- default title
- default description
- default social image
- sitemap configuration
- robots configuration

Structured data should be generated by the frontend/API layer rather than allowing users to inject arbitrary JSON-LD scripts.

---

# 35. URL and Slug Rules

Slugs must:

- be lowercase
- use hyphens
- be unique per content type where applicable
- be validated server-side

Changing a published slug should provide a mechanism for redirects.

Example:

```text
/projects/old-name
        ↓
301 redirect
        ↓
/projects/new-name
```

---

# 36. Contact Messages

The CMS must store contact submissions securely.

Fields:

```text
id
name
email
phone
subject
message
status
created_at
updated_at
```

Possible statuses:

```text
UNREAD
READ
REPLIED
ARCHIVED
SPAM
```

Never expose messages through public endpoints.

---

# 37. Spam Protection

Contact forms must eventually support:

- server-side validation
- rate limiting
- honeypot and/or CAPTCHA where appropriate
- email validation
- payload size limits

Do not depend solely on frontend validation.

---

# 38. Audit Logging

Record important administrative actions.

Examples:

```text
LOGIN
LOGOUT
CREATE
UPDATE
DELETE
PUBLISH
UNPUBLISH
RESTORE_REVISION
MEDIA_UPLOAD
MEDIA_DELETE
SETTINGS_UPDATE
ROLE_CHANGE
```

Audit logs should include:

```text
actor
action
resource_type
resource_id
timestamp
metadata
```

Do not store sensitive secrets in audit metadata.

---

# 39. Error Handling

The API must return predictable errors.

Example:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The page title is required.",
    "fields": {
      "title": "Required"
    }
  }
}
```

Frontend errors must be human-readable.

Do not expose stack traces in production.

---

# 40. Code Standards

Small functions.

Explicit types.

No unrelated refactors.

No over-engineering.

Prefer:

```text
clear
typed
testable
boring
maintainable
```

over clever abstractions.

Use meaningful names.

Avoid:

```text
data
thing
foo
bar
temp
misc
```

for production domain concepts.

Do not use `any` unless there is a documented reason.

Do not suppress TypeScript errors casually.

Do not disable lint rules without justification.

---

# 41. Repository Structure

Recommended:

```text
.
├── AGENTS.md
├── README.md
├── package.json
├── pnpm-workspace.yaml
├── apps/
│   ├── admin/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── features/
│   │   │   ├── hooks/
│   │   │   ├── lib/
│   │   │   └── routes/
│   │   └── tests/
│   │
│   ├── api/
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   ├── middleware/
│   │   │   ├── plugins/
│   │   │   ├── lib/
│   │   │   └── server.ts
│   │   └── tests/
│   │
│   └── web/
│       ├── src/
│       └── tests/
│
├── packages/
│   ├── ui/
│   ├── types/
│   ├── validation/
│   ├── editor/
│   └── config/
│
├── db/
│   ├── schema/
│   ├── migrations/
│   └── seed/
│
├── prompts/
├── docs/
└── tests/
```

Adapt to the actual repository.

Do not restructure an existing repository blindly.

---

# 42. Environment Variables

Use server-side environment variables for secrets.

Example:

```text
DATABASE_URL=

AUTH_SECRET=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

RESEND_API_KEY=

PUBLIC_APP_URL=
ADMIN_APP_URL=
API_URL=
```

Never commit real secrets.

Provide:

```text
.env.example
```

with placeholders only.

---

# 43. Database Rules

All schema changes require migrations.

Never modify production schema manually without a migration.

Every migration must be:

- deterministic
- reviewable
- reversible where practical
- tested

Use foreign keys where appropriate.

Use indexes for:

- slugs
- status
- published dates
- foreign keys
- common search fields

---

# 44. Seed Data

Seed data must be clearly marked as demo/development data.

Do not seed fictional professional achievements and then present them as Paul's real information.

Use obvious placeholders:

```text
Example Project
Example Company
Replace with real content
```

---

# 45. Development Phases

The development must follow these phases in order unless a prompt explicitly documents why the order must change.

---

## PHASE 01 — Discovery & Project Audit

Goal:

Understand the repository and finalize constraints.

Tasks:

1. Inspect repository.
2. Confirm package manager.
3. Confirm existing framework.
4. Confirm environment.
5. Identify existing code.
6. Identify existing database.
7. Identify existing authentication.
8. Identify reusable components.
9. Identify existing design system.
10. Record technical debt.
11. Confirm development scripts.
12. Confirm deployment target.
13. Create initial architecture notes.

Deliverables:

```text
docs/project-discovery.md
docs/architecture.md
```

Acceptance:

- repository understood
- no unnecessary rewrite proposed
- stack confirmed
- risks documented

---

## PHASE 02 — Project Foundation

Goal:

Create a stable development foundation.

Tasks:

- configure TypeScript
- configure Tailwind
- configure linting
- configure formatting
- configure testing
- configure environment validation
- establish monorepo/app structure if required
- establish shared types
- establish API client conventions
- establish error handling conventions

Acceptance:

- development server starts
- admin app starts
- API starts
- tests run
- lint runs
- type checking runs

---

## PHASE 03 — Database & Domain Model

Goal:

Build the CMS data foundation.

Tasks:

- configure Neon
- configure Drizzle
- define schema
- create migrations
- define relationships
- define enums
- define indexes
- create development seed system

Acceptance:

- migration succeeds
- database connects
- schema is reproducible
- seed runs safely

---

## PHASE 04 — Authentication & Authorization

Goal:

Secure the CMS.

Tasks:

- authentication
- session management
- role system
- permissions
- protected API routes
- protected admin routes
- logout
- session expiration
- authorization middleware

Acceptance:

- unauthenticated user cannot access admin
- authenticated administrator can access allowed modules
- unauthorized user receives correct error
- secrets remain server-side

---

## PHASE 05 — Admin Shell

Goal:

Create the CMS application shell.

Build:

```text
Sidebar
Topbar
Breadcrumbs
Page title
Command/search area where useful
User menu
Notifications
Content area
Responsive navigation
```

Acceptance:

- navigation works
- active state works
- responsive layout works
- protected routes work

---

## PHASE 06 — Dashboard

Goal:

Create useful CMS overview.

Build:

- content counts
- recent content
- recent messages
- recent activity
- draft status
- quick actions

Acceptance:

- all displayed numbers come from real data
- loading/error/empty states exist

---

## PHASE 07 — Core Content Management

Implement CRUD in this order:

1. Site Profile
2. Pages
3. Projects
4. Services
5. Skills
6. Experience
7. Education
8. Certifications
9. Testimonials

Each module requires:

- list
- search where useful
- filters where useful
- create
- edit
- validation
- delete/archive
- status
- empty state
- loading state
- error state

---

## PHASE 08 — Media Library

Goal:

Build Cloudinary-backed media management.

Tasks:

- media upload
- upload signing
- media metadata
- media picker
- search
- filtering
- preview
- alt text
- folder organization
- deletion
- safe replacement

Acceptance:

- images upload correctly
- video/audio/document handling follows supported Cloudinary resource types
- secrets never reach browser
- media can be selected from content editors

---

## PHASE 09 — Rich Text Editor

Goal:

Provide controlled rich-text editing.

Tasks:

- Tiptap integration
- toolbar
- headings
- paragraphs
- links
- lists
- quotes
- code blocks
- media insertion where appropriate

Acceptance:

- content serializes predictably
- content renders safely
- arbitrary scripts cannot execute

---

## PHASE 10 — Page Builder

Goal:

Create WordPress-like visual page editing.

Tasks:

- block registry
- block picker
- block insertion
- block editing
- block deletion
- duplication
- reordering
- visibility
- block settings
- preview
- responsive editor behavior

Initial blocks:

```text
Hero
Stats
About
Skills
Services
Projects
Experience
Testimonials
Blog
CTA
Rich Text
Image
Video
Spacer
```

Acceptance:

An administrator can create a homepage entirely from the CMS without editing code.

---

## PHASE 11 — Global Sections & Site Editor

Goal:

Allow site-wide content changes.

Build:

- header editor
- footer editor
- global CTA
- navigation
- social links
- site profile
- global SEO

Acceptance:

An administrator can change global site information without editing code.

---

## PHASE 12 — Publishing Workflow

Goal:

Make the CMS production-safe.

Implement:

- draft
- save
- autosave
- preview
- publish
- unpublish
- archive
- revisions
- restore
- optional scheduling

Acceptance:

- unpublished content is never returned from public API
- revisions remain intact
- publishing is transactional

---

## PHASE 13 — Blog CMS

Goal:

Build article publishing.

Implement:

- posts
- categories
- tags
- featured images
- author
- rich content
- SEO
- drafts
- publishing
- revisions

Acceptance:

A non-technical administrator can publish a complete blog article without code.

---

## PHASE 14 — Navigation & URL Management

Implement:

- menus
- nested menu items
- ordering
- page references
- external URLs
- slug management
- redirects

Acceptance:

Navigation can be changed from admin without source-code changes.

---

## PHASE 15 — SEO CMS

Implement:

- page SEO
- project SEO
- post SEO
- default SEO
- social images
- canonical URLs
- robots configuration
- sitemap data

Acceptance:

Every public content type can be SEO-managed from the CMS.

---

## PHASE 16 — Contact Management

Implement:

- contact endpoint
- validation
- spam controls
- message storage
- email notification
- message status
- admin inbox

Acceptance:

A visitor can submit a contact message and the administrator can manage it securely.

---

## PHASE 17 — Audit & System Management

Implement:

- audit logs
- system health
- database status
- media service status
- email service status
- application version

Do not expose sensitive diagnostics publicly.

---

## PHASE 18 — Public API

Goal:

Create the contract used by the future frontend.

Rules:

- published content only
- stable DTOs
- no internal database leakage
- caching where appropriate
- pagination
- filtering where appropriate

Document all endpoints.

---

## PHASE 19 — Frontend Foundation

Only after CMS/API approval.

Tasks:

- React frontend
- routing
- design system
- global layout
- header
- footer
- API integration
- loading states
- error states

---

## PHASE 20 — Frontend Design Implementation

Build the public site from the CMS.

Initial pages:

```text
Home
About
Services
Projects
Project Case Study
Experience
Blog
Blog Article
Contact
Resume
404
```

The frontend must consume CMS data rather than duplicate it in code.

---

## PHASE 21 — Brand Identity Implementation

Finalize:

- logo
- monogram
- favicon
- typography
- colors
- spacing
- button styles
- cards
- icon language
- photography direction
- motion language
- voice/content rules

Brand identity must represent:

> Paul Augustine Owoicho

and not James/Zelio.

---

## PHASE 22 — SEO, Accessibility & Performance

Targets:

```text
WCAG 2.2 AA
Good Core Web Vitals
Semantic HTML
Keyboard navigation
Reduced motion support
Responsive images
Optimized media
Structured data
Sitemap
Robots
Open Graph
```

---

## PHASE 23 — Security Review

Review:

- authentication
- authorization
- CSRF where applicable
- XSS
- SQL injection
- file uploads
- Cloudinary credentials
- API rate limiting
- contact spam
- session handling
- secrets
- error leakage
- dependency vulnerabilities

---

## PHASE 24 — QA

Test:

### CMS

- login
- logout
- CRUD
- page builder
- media
- publishing
- revisions
- menus
- settings
- blog
- messages

### API

- authentication
- authorization
- validation
- error responses
- public/private boundaries

### Frontend

- desktop
- tablet
- mobile
- navigation
- forms
- project pages
- blog
- SEO

### Browser

At minimum:

- Chrome
- Firefox
- Edge
- Safari where available

---

## PHASE 25 — Deployment

Production architecture must be documented.

Required:

- production database
- environment variables
- Cloudinary
- email
- domain
- HTTPS
- backups
- monitoring
- logging
- deployment process
- rollback process

---

## PHASE 26 — Content Population

Only use verified information about Paul.

Content categories:

```text
Professional profile
Skills
Projects
Experience
Services
Education
Certifications
Testimonials
Blog
Resume
Contact
Social profiles
```

No fabricated content.

---

## PHASE 27 — Launch

Before launch:

- production smoke test
- test forms
- test admin login
- test publishing
- test media
- test SEO
- test mobile
- test analytics
- test domain
- test redirects
- test error pages
- test backup/recovery

---

# 46. Acceptance Criteria for the CMS

The CMS is considered MVP-complete when an administrator can:

1. Log in securely.
2. Access the dashboard.
3. Edit Paul's profile.
4. Upload media.
5. Create a page.
6. Build a page using blocks.
7. Reorder blocks.
8. Edit block settings.
9. Save a draft.
10. Preview a draft.
11. Publish a page.
12. Unpublish a page.
13. Restore an earlier revision.
14. Create a project.
15. Publish a project.
16. Create services.
17. Manage skills.
18. Manage experience.
19. Manage education.
20. Manage certifications.
21. Manage testimonials.
22. Create a blog post.
23. Publish a blog post.
24. Manage navigation.
25. Manage global settings.
26. Manage SEO metadata.
27. View contact messages.
28. Change social links.
29. Change site branding/content.
30. Perform all of the above without editing source code.

---

# 47. Frontend Contract Requirement

The CMS must be designed so the public frontend can later be replaced without rewriting the database.

The frontend should only need:

```text
API
+
Design system
+
Rendering components
```

It must not need to know:

- database implementation
- Drizzle
- Neon internals
- Cloudinary credentials
- admin permissions
- revision internals
- audit logs

---

# 48. Definition of Done

A task is done only when:

- requested behavior works
- types pass
- lint passes
- tests pass where applicable
- relevant API contracts are updated
- migrations exist where required
- error states are handled
- loading states are handled
- empty states are handled
- authorization is enforced
- no secrets are exposed
- no unrelated files were modified
- documentation is updated where necessary
- exact manual test steps are known

---

# 49. Testing Requirements

Every meaningful feature must have appropriate tests.

## Unit tests

Use for:

- validation
- business rules
- serializers
- permission checks
- block transformations

## Integration tests

Use for:

- database operations
- API routes
- publishing
- authentication

## E2E tests

Use for critical flows:

```text
Login
Create page
Edit page
Publish page
Create project
Upload media
Create blog post
Publish blog post
Submit contact form
```

---

# 50. Manual Test Format

Every implementation response must include:

```text
Tested:

1. Run command:
   ...

2. Open:
   ...

3. Perform:
   ...

Expected:
   ...

Result:
   PASS / FAIL
```

Do not say "tested" without saying what was tested.

---

# 51. Documentation Requirements

Maintain:

```text
README.md
AGENTS.md

docs/
├── architecture.md
├── database.md
├── api.md
├── cms.md
├── page-builder.md
├── media.md
├── authentication.md
├── deployment.md
├── brand.md
└── testing.md
```

Keep documentation synchronized with implementation.

---

# 52. Change Management

When changing a core schema or API:

1. Explain why.
2. Identify affected modules.
3. Update migration.
4. Update types.
5. Update API documentation.
6. Update tests.
7. Update frontend contracts if applicable.

Do not make silent breaking changes.

---

# 53. Implementation Prompt Template

Every implementation prompt must use this structure:

```md
# Implementation Prompt: <NAME>

## Objective

<what will be built>

## Context

<why it is needed>

## Scope

### In scope

- ...

### Out of scope

- ...

## Existing implementation

<what was inspected>

## Files/modules

### Create

- ...

### Modify

- ...

### Do not modify

- ...

## Data changes

<schema/migration changes>

## API changes

<routes/contracts>

## UI changes

<screens/components>

## Security

<security requirements>

## Acceptance criteria

- [ ] ...
- [ ] ...
- [ ] ...

## Tests

- [ ] ...
- [ ] ...

## Manual verification

<exact steps>

## Risks

<known risks>

## Rollback

<rollback approach>
```

---

# 54. When in Doubt

Keep it small.

Use the relevant skill.

Ask a focused question.

Do not invent requirements.

Do not invent personal information.

Do not copy James.dev.

Do not overbuild.

Do not bypass the CMS.

Do not hard-code content that belongs in the CMS.

Save a prompt.

Get approval.

Implement.

Run checks.

Share test steps.

---

# 55. Golden Rules

1. **CMS first.**
2. **Content must be editable without code.**
3. **The database is the source of truth for managed content.**
4. **The API is the boundary between CMS/backend and frontend.**
5. **Published content only is public.**
6. **Secrets remain server-side.**
7. **Cloudinary handles media; PostgreSQL stores metadata.**
8. **Use typed structured blocks rather than arbitrary code.**
9. **Every important content type supports drafts and publishing.**
10. **Important content supports revisions.**
11. **Authorization is enforced server-side.**
12. **Never fabricate Paul's professional information.**
13. **Do not clone the reference site.**
14. **Do not introduce unnecessary technology.**
15. **Do not perform unrelated refactors.**
16. **Write the implementation prompt before significant implementation.**
17. **Get approval before executing the implementation prompt.**
18. **Test every meaningful change.**
19. **Document architectural changes.**
20. **Build the system so the frontend can evolve independently of the CMS.**

---

# 56. Final Product Vision

The completed platform should behave like:

```text
                 PAUL AUGUSTINE OWOICHO
                         │
                         ▼
                ┌──────────────────┐
                │    ADMIN CMS     │
                └────────┬─────────┘
                         │
       ┌─────────────────┼─────────────────┐
       ▼                 ▼                 ▼
   Content             Media            Settings
       │                 │                 │
       └─────────────────┼─────────────────┘
                         ▼
                    PostgreSQL
                      (Neon)
                         │
                         ▼
                    Versioned API
                         │
                         ▼
                Public React Frontend
                         │
             ┌───────────┼───────────┐
             ▼           ▼           ▼
           Home       Projects      Blog
             │           │           │
             └───────────┼───────────┘
                         ▼
                  Public Portfolio
```

The administrator should be able to change the site's content and structure from the CMS without opening the source code.

The frontend should be a presentation layer over the CMS, not a second source of truth.

The final result should present **Paul Augustine Owoicho** as a credible professional technology brand with a premium portfolio experience inspired by the strengths of the James.dev/Zelio reference, while remaining original in implementation, content, design system, and identity.
