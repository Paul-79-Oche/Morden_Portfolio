# UI System Design — Visual Reference

## Paul Augustine Owoicho Portfolio CMS

**Version:** 1.0  
**Status:** Authoritative UI/UX Reference  
**Primary surface:** Admin CMS  
**Future surface:** Public Portfolio Frontend

---

## 1. Purpose

This document defines the visual and interaction system for the Paul Augustine Owoicho Portfolio CMS.

It is intentionally separate from `AGENTS.md`:

- `AGENTS.md` defines project/engineering rules and tells the agent when this document is mandatory.
- This document defines the visual system and UI behavior.
- `prompts/` defines approved implementation work.

When implementing UI, the agent must consult this document and the reference image before inventing new patterns.

---

## 2. Visual Reference Image

The primary visual reference is:

`docs/ui-reference/ui-system-reference.png`

The image is a **visual-direction reference**, not a literal template to clone. It demonstrates the desired qualities of:

- clean modern dashboard composition
- generous whitespace
- rounded surfaces
- restrained shadows
- strong information hierarchy
- structured navigation
- polished forms
- cards and data visualization
- responsive multi-screen consistency

The final product must use the project's own content, brand tokens, layout decisions, and identity.

---

## 3. Design Philosophy

The UI should communicate:

> A premium developer workspace combined with a refined personal portfolio.

### Core qualities

- Professional
- Modern
- Technical
- Premium
- Clean
- Human
- Minimal
- Credible

### Avoid

- excessive gradients
- excessive glassmorphism
- decorative animation without purpose
- heavy shadows
- visual noise
- overly rounded everything
- generic template aesthetics
- copied James.dev/Zelio layouts

---

## 4. Brand Tokens

### Core brand

| Token | Value | Primary use |
|---|---|---|
| Primary | `#4F46E5` | Primary actions, links, active states |
| Primary Dark | `#3730A3` | Hover, pressed, stronger emphasis |
| Accent / Oxblood | `#E07A6F` | Brand accents and secondary emphasis |
| Highlight / Amber | `#F59E0B` | Attention, warnings, highlights |

### Light theme

| Token | Value | Use |
|---|---|---|
| Background | `#F8FAFC` | Application/page canvas |
| Surface | `#FFFFFF` | Cards, panels, modals |
| Text | `#0F172A` | Primary text |
| Muted | `#475569` | Secondary text |
| Border | `#E2E8F0` | Borders and dividers |

### Dark theme

| Token | Value | Use |
|---|---|---|
| Background | `#0B1020` | Application/page canvas |
| Surface | `#121A2F` | Cards, panels, modals |
| Text | `#E2E8F0` | Primary text |
| Border | `#24304A` | Borders and dividers |

Dark secondary text should normally be derived from the dark text token with controlled opacity instead of introducing unnecessary new brand colors.

---

## 5. Semantic Token Architecture

UI components must consume semantic tokens rather than raw brand values.

```text
Primitive brand tokens
        ↓
Semantic tokens
        ↓
Component tokens
        ↓
UI components
```

Recommended semantic tokens:

```text
color.background
color.surface
color.surface-elevated
color.text
color.text-muted
color.text-inverse
color.border
color.border-strong
color.primary
color.primary-hover
color.primary-active
color.accent
color.highlight
color.success
color.warning
color.error
color.info
```

Example CSS strategy:

```css
:root {
  --color-primary: #4F46E5;
  --color-primary-dark: #3730A3;
  --color-accent: #E07A6F;
  --color-highlight: #F59E0B;
  --color-background: #F8FAFC;
  --color-surface: #FFFFFF;
  --color-text: #0F172A;
  --color-text-muted: #475569;
  --color-border: #E2E8F0;
}

[data-theme="dark"] {
  --color-background: #0B1020;
  --color-surface: #121A2F;
  --color-text: #E2E8F0;
  --color-border: #24304A;
}
```

Components must reference variables/semantic tokens rather than literal hex values.

---

## 6. Theme Editor

The Theme Editor is the administrative control surface for the visual system.

### Editable groups

#### Brand

- Primary
- Primary Dark
- Accent
- Highlight
- Logo
- Light logo
- Dark logo
- Favicon

#### Theme

- Light colors
- Dark colors
- Default mode: Light / Dark / System

#### Typography

- Heading font
- Body font
- Code font
- Base size
- Heading scale

#### Layout

- Container width
- Page padding
- Section spacing

#### Components

- Card radius
- Button radius
- Input radius
- Shadow strength

### Safety rule

V1 must not expose arbitrary:

- CSS
- JavaScript
- HTML injection
- React components
- Tailwind class editing

Theme configuration must remain structured and validated.

### Theme workflow

```text
Current Theme
     ↓
Edit
     ↓
Draft Theme
     ↓
Preview
     ↓
Publish
     ↓
Live Theme
```

Where theme versioning is implemented, rollback must be possible.

---

## 7. Typography

Recommended initial typography:

- **Inter** — application/body UI
- **Space Grotesk** — major headings/public portfolio
- **JetBrains Mono** — code and technical metadata

Fonts are configuration, not hard-coded identity. The Theme Editor may later make them configurable.

### Scale

| Token | Size | Use |
|---|---:|---|
| Display | 56px | Public hero |
| H1 | 40px | Major page headings |
| H2 | 32px | Section headings |
| H3 | 24px | Component headings |
| H4 | 20px | Small headings |
| Body Large | 18px | Intro text |
| Body | 16px | Standard UI/body |
| Body Small | 14px | Supporting text |
| Caption | 12px | Metadata |
| Code | 13–14px | Technical content |

Weights:

```text
400 Regular
500 Medium
600 Semibold
700 Bold
```

Use 700 selectively.

---

## 8. Spacing

Use a 4px-based spacing scale:

```text
4   8   12   16   20   24   32   40   48   64   80   96   128
```

Most application UI should use 8–64px spacing. Larger spacing is reserved for major sections and public hero areas.

---

## 9. Layout

Recommended application content width:

```text
1280px–1440px
```

Standard page padding:

```text
24px–32px
```

Do not increase content width indefinitely on very large displays; preserve readable line lengths and whitespace.

### Breakpoints

```text
sm  640px
md  768px
lg  1024px
xl  1280px
2xl 1536px
```

### Mobile

- Sidebar becomes a drawer.
- Multi-column layouts collapse.
- Tables become scrollable or card-based where appropriate.
- Builder panels stack or become drawers.
- Forms become one column.

### Tablet

- Two-column layouts where useful.
- Navigation may collapse.
- Reduce page padding.

### Desktop

- Full sidebar.
- Multi-column dashboards.
- Three-pane page builder.
- Expanded tables.

---

## 10. Radius and Elevation

Recommended radius:

```text
Small   6px
Medium  8px
Large   12px
XL      16px
Pill    9999px
```

Default component radius should normally be 8–12px.

Use borders as the primary separation mechanism. Shadows are secondary.

Recommended elevation:

```text
Small   0 1px 2px rgba(15, 23, 42, 0.05)
Medium  0 4px 12px rgba(15, 23, 42, 0.08)
Large   0 12px 32px rgba(15, 23, 42, 0.12)
```

---

## 11. Admin Application Shell

The desktop shell follows:

```text
┌─────────────────────────────────────────────────────────────┐
│ TOP BAR                                                     │
├───────────────┬─────────────────────────────────────────────┤
│ SIDEBAR       │ MAIN CONTENT                                │
│               │                                             │
│ Dashboard     │ Page Header                                 │
│ Content       │ ─────────────────────────────────────────── │
│ Media         │                                             │
│ Appearance    │ Screen content                              │
│ Messages      │                                             │
│ SEO           │                                             │
│ Settings      │                                             │
└───────────────┴─────────────────────────────────────────────┘
```

### Sidebar navigation

```text
Dashboard

Content
  Pages
  Projects
  Services
  Skills
  Experience
  Education
  Certifications
  Testimonials
  Blog

Appearance
  Theme
  Page Builder
  Navigation
  Global Sections

Media
  Media Library

Communication
  Contact Messages

Optimization
  SEO

Settings
  General
  Users & Roles
  Publishing
  Integrations
  System
```

Active navigation uses an Indigo-tinted state and should not be surrounded by unnecessary borders.

### Top bar

The top bar should support:

- global search
- preview
- notifications
- user/profile menu
- theme toggle
- contextual actions

---

## 12. Dashboard

The dashboard answers:

> What is happening with my portfolio?

Recommended composition:

```text
Dashboard
Good morning, Paul.

[ Pages ] [ Projects ] [ Messages ] [ Published ]

Recent Content                         Quick Actions

Publishing Activity
```

Dashboard cards use the surface token, subtle borders, strong numbers, and restrained supporting metadata.

---

## 13. Content Management Screens

All CMS content modules should share the same screen structure:

```text
Page title                         + Primary Action
Description
────────────────────────────────────────────────────────
Search      Filters      Status      Bulk actions
────────────────────────────────────────────────────────
Table/list
```

Tables should support, where applicable:

- search
- filtering
- sorting
- pagination
- bulk selection
- bulk actions
- status badges
- row actions

Avoid unnecessary column density.

---

## 14. Forms

Forms prioritize clarity over density.

Every field should provide:

- label
- optional helper text
- validation
- error message
- focus state
- disabled state
- required indicator where applicable

Primary form actions should be visually obvious.

Example hierarchy:

```text
[ Save Draft ]    [ Publish ]
                       ↑
                  Primary action
```

---

## 15. Buttons

### Primary

- Indigo background
- Primary Dark on hover/pressed
- White text

### Secondary

- Surface background
- Border token
- Primary text

### Ghost

- Minimal/no background
- Used for low-emphasis actions

### Destructive

Use the semantic danger token. Do not use the Oxblood brand token as a generic destructive state merely because it is part of the brand palette.

Every interactive button must define:

```text
Default
Hover
Focus
Active
Disabled
Loading
```

---

## 16. Page Builder

The page builder is the core WordPress-like editing experience.

Desktop reference:

```text
┌──────────────┬──────────────────────────────┬───────────────┐
│ BLOCKS       │ CANVAS                       │ PROPERTIES    │
│              │                              │               │
│ Hero         │  ┌────────────────────────┐  │ Block         │
│ Text         │  │        HERO            │  │ Settings      │
│ Image        │  └────────────────────────┘  │ Typography    │
│ Projects     │                              │ Spacing       │
│ Services     │  + Add Block                 │ Visibility    │
└──────────────┴──────────────────────────────┴───────────────┘
```

The editor must be visual, structured, reversible, and non-technical.

Administrators should not need HTML/CSS/JavaScript knowledge to construct a page.

### Initial block library

**Content**

- Rich Text
- Heading
- Paragraph
- Image
- Video
- Audio

**Portfolio**

- Hero
- About
- Skills
- Services
- Projects
- Experience
- Education
- Certifications
- Testimonials

**Marketing**

- Statistics
- CTA
- Contact
- Newsletter

**Layout**

- Section
- Columns
- Container
- Divider
- Spacer

A block is structured data, not arbitrary source code.

---

## 17. Rich Text Editor

Recommended editor: **Tiptap**.

Initial controls:

- bold
- italic
- underline/strike where appropriate
- headings
- lists
- quote
- code
- links
- images

Output must be sanitized. CMS content must never become an arbitrary script execution mechanism.

---

## 18. Media Library

The Media Library should feel like a modern asset manager.

```text
Media Library

[ Upload ] [ Search ] [ Type ▼ ]

┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
│ IMAGE  │ │ IMAGE  │ │ VIDEO  │ │ IMAGE  │
└────────┘ └────────┘ └────────┘ └────────┘
```

Each asset should expose, where applicable:

- preview
- filename
- type
- dimensions
- size
- Cloudinary public identifier
- alt text
- caption
- upload date
- usage references

---

## 19. Modal and Drawer Rules

Use modals for short decisions:

- confirmation
- delete confirmation
- publish confirmation
- simple quick edit

Use drawers for contextual editing:

- block settings
- media metadata
- filters
- quick edit
- mobile navigation

Use dedicated pages for complex workflows.

---

## 20. Feedback States

### Empty

Explain what is missing and provide a useful next action.

### Loading

Prefer skeleton states over blank screens.

### Error

Explain:

1. What happened.
2. Why, when known.
3. What the user can do next.

### Success

Use short confirmation such as:

```text
✓ Project saved
✓ Changes published
✓ Media uploaded
```

Important information must not exist only in a disappearing toast.

---

## 21. Public Portfolio Direction

The public frontend inherits the design system but has a different density and purpose.

```text
ADMIN
Functional
Structured
Productivity-focused

PUBLIC
Editorial
Visual
Storytelling-focused
Portfolio-focused
```

The public website should communicate:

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

A developer-oriented hero can use strong typography, concise positioning, proof points, and clear project/contact actions.

All actual personal information must come from CMS-managed data. Never invent professional facts.

---

## 22. James.dev / Zelio Relationship

The James.dev / Zelio reference may influence information architecture and presentation quality, including:

- developer positioning
- project presentation
- service presentation
- technical credibility
- portfolio storytelling

It must not be copied literally.

Do not reproduce its:

- source code
- exact layout
- exact copy
- proprietary assets
- exact visual identity
- exact CSS
- fictional content

The final product must have an original Paul Augustine Owoicho identity.

---

## 23. Icons

Use **Lucide** consistently.

Recommended icon sizing:

```text
16px — compact controls
20px — standard navigation/actions
24px — prominent controls
```

Avoid mixing unrelated icon libraries.

---

## 24. Images

Portfolio imagery should normally use 8–16px radius depending on context.

The CMS should support:

- cover
- contain
- original
- focal point where required

Image optimization and delivery are handled through Cloudinary.

---

## 25. Accessibility

Target **WCAG 2.2 AA**.

Required:

- keyboard navigation
- visible focus indicators
- semantic HTML
- accessible labels
- sufficient contrast
- screen-reader support
- accessible dialogs
- accessible menus
- accessible form errors
- status communication that does not depend on color alone
- reduced-motion support

Recommended focus treatment:

```css
outline: 2px solid var(--color-primary);
outline-offset: 2px;
```

---

## 26. Motion

Motion communicates state changes; it should not decorate the application unnecessarily.

Recommended durations:

```text
Fast    100–150ms
Normal  150–250ms
Slow    250–400ms
```

Use motion for:

- dropdowns
- drawers
- modals
- hover states
- page-builder interactions
- toast appearance

Respect `prefers-reduced-motion`.

---

## 27. Responsive UI QA

Every major component/screen must be checked at:

```text
Mobile
Tablet
Desktop
```

And, where applicable:

```text
Default
Hover
Focus
Active
Selected
Disabled
Loading
Error
Success
Empty
```

---

## 28. Component System

Recommended categories:

```text
Foundation
  Colors
  Typography
  Spacing
  Icons
  Motion

Layout
  Container
  Stack
  Grid
  Split
  Section

Navigation
  Sidebar
  Header
  Tabs
  Breadcrumbs
  Pagination

Forms
  Input
  Textarea
  Select
  Checkbox
  Radio
  Switch
  File Upload

Feedback
  Alert
  Toast
  Modal
  Drawer
  Tooltip
  Progress

Data
  Table
  Card
  Badge
  List
  Timeline

CMS
  Editor
  Block
  Media Picker
  Page Builder
  Theme Editor
```

A component must consume shared tokens and existing shared primitives whenever possible.

---

## 29. Component Token Rule

Do not implement this:

```tsx
className="bg-[#4F46E5]"
```

Prefer:

```tsx
className="bg-primary"
```

Likewise, avoid inline raw brand values such as:

```tsx
style={{ color: '#4F46E5' }}
```

The goal is that a Theme Editor change can update the visual system without editing individual page/component source files.

---

## 30. UI Quality Checklist

Before considering a screen complete:

```text
□ Clear visual hierarchy
□ Correct design tokens
□ No hard-coded brand colors
□ Light theme checked
□ Dark theme checked where supported
□ Mobile checked
□ Tablet checked
□ Desktop checked
□ Keyboard navigation checked
□ Focus states checked
□ Loading state checked
□ Empty state checked
□ Error state checked
□ Success feedback checked
□ Primary action is obvious
□ No unnecessary visual decoration
□ Accessibility requirements considered
```

---

## 31. Relationship to AGENTS.md

`AGENTS.md` is the governing project instruction file.

This document is the governing UI/UX reference.

When a task changes UI architecture or visual behavior:

1. Read `AGENTS.md`.
2. Read this document.
3. Inspect the existing implementation.
4. Write the required implementation prompt in `prompts/`.
5. Get approval.
6. Implement only the approved scope.
7. Run UI/accessibility tests where applicable.
8. Update this document when the approved change alters the established design system.
