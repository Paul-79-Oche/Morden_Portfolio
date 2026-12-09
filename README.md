# Paul Augustine Owoicho — Professional Personal Portfolio CMS

A WordPress-style, admin-first content management platform and high-performance public developer portfolio for **Paul Augustine Owoicho**.

Built with a modular TypeScript monorepo, Neon PostgreSQL, Drizzle ORM, Fastify, Cloudinary, and React.

---

## 🏗️ Architecture Overview

The platform uses a modular pnpm workspace monorepo separating administrative content management, public presentation, shared business rules, and server infrastructure:

```text
apps/
├── admin/         # React 18 + Vite + Tailwind CSS Admin CMS Dashboard (port 5173)
├── api/           # Node.js + Fastify + Drizzle ORM REST API (port 4000)
└── web/           # React 18 + Vite + Tailwind CSS Public Portfolio Frontend (port 5174)

packages/
├── types/         # Shared TypeScript domain interfaces & API contracts
├── validation/    # Shared Zod validation schemas
├── ui/            # Shared design system primitives & components
├── editor/        # Page builder & block editor logic
└── config/        # Shared tooling configuration (tsconfig, eslint)

docs/
├── UI-SYSTEM-DESIGN.md       # Authoritative design tokens & visual source of truth
└── VERIFICATION-RUNBOOK.md   # Step-by-step verification flows for CMS & frontend
```

---

## ⚡ Tech Stack

| Layer | Technologies |
|---|---|
| **Admin CMS UI** | React 18, TypeScript, Vite, Tailwind CSS, TanStack Query v5, dnd-kit, Lucide Icons |
| **Public Frontend** | React 18, TypeScript, Vite, Tailwind CSS, TanStack Query v5, React Router v6 |
| **Backend API** | Node.js, Fastify, TypeScript, `@fastify/swagger`, `@fastify/swagger-ui` |
| **Database** | Neon Serverless PostgreSQL (29 tables) |
| **ORM & Migrations** | Drizzle ORM & Drizzle Kit |
| **Media Management**| Cloudinary CDN (responsive image transformations & folder taxonomy) |
| **Validation** | Zod shared schemas across client and server |
| **Authentication** | Cryptographically signed, HTTP-only session cookies with bcrypt hashing |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: `>= 20.0.0`
- **pnpm**: `>= 9.0.0`
- **PostgreSQL**: Neon PostgreSQL connection string
- **Cloudinary**: Cloud name, API key, and API secret

### 1. Environment Setup

Create `apps/api/.env` with your credentials:

```bash
# Server Configuration
PORT=4000
NODE_ENV=development
HOST=0.0.0.0
CORS_ORIGIN=http://localhost:5173,http://localhost:5174
SESSION_SECRET=your-secure-32-char-session-secret-here

# Neon PostgreSQL Database
DATABASE_URL=postgresql://user:password@your-neon-host/dbname?sslmode=require

# Cloudinary Storage
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### 2. Install Dependencies

```bash
# In the repository root:
pnpm install
```

### 3. Database Migrations & Seeding

```bash
# Run database migrations
pnpm --filter api db:migrate

# Seed initial admin user and default settings
pnpm --filter api db:seed
```

### 4. Running the Development Servers

You can launch all applications concurrently:

```bash
pnpm dev
```

Or run individual apps in separate terminals:

```bash
pnpm dev:api    # REST API at http://localhost:4000
pnpm dev:admin  # Admin CMS at http://localhost:5173
pnpm dev:web    # Public Portfolio at http://localhost:5174
```

---

## 📡 API Endpoints & Interactive Documentation

Once the API server is running, explore interactive Swagger/OpenAPI documentation:

- **Swagger UI**: [http://localhost:4000/docs](http://localhost:4000/docs)
- **OpenAPI 3.0 JSON Spec**: [http://localhost:4000/api/v1/openapi.json](http://localhost:4000/api/v1/openapi.json)
- **Health Check**: [http://localhost:4000/health](http://localhost:4000/health)

### Core Route Prefixes

| Prefix | Description | Auth Required |
|---|---|---|
| `/api/v1/auth` | Login, logout, current session inspection | No / Session |
| `/api/v1/public` | Bootstrap, published pages, projects, blog, resume | No (Public) |
| `/api/v1/pages` | Visual page builder and block configurations | Yes |
| `/api/v1/projects` | Technical case studies, categories, technologies | Yes |
| `/api/v1/services` | Service capabilities & display orders | Yes |
| `/api/v1/skills` | Categorized technical skills taxonomy | Yes |
| `/api/v1/experience` | Career history and milestone achievements | Yes |
| `/api/v1/education` | Academic degrees and credentials | Yes |
| `/api/v1/certifications`| Professional certifications & credentials | Yes |
| `/api/v1/testimonials` | Peer endorsements & client feedback | Yes |
| `/api/v1/blog` | Blog posts, categories, tags, and reading estimates | Yes / Read |
| `/api/v1/media` | Cloudinary uploads, folders, asset metadata | Yes |
| `/api/v1/menus` | Header, footer, and mobile navigation menus | Yes |
| `/api/v1/settings` | Site metadata, profile, and visual Theme Editor | Yes |
| `/api/v1/seo` | Global SEO metadata, social cards, URL redirects | Yes |
| `/api/v1/contact` | Public contact submission & admin inquiry inbox | Public / Yes |
| `/api/v1/revisions` | Audit logs and historical content snapshots | Yes |

---

## 🎨 Visual System & Theme Editor

The visual design is governed by `docs/UI-SYSTEM-DESIGN.md`.

All styling uses semantic design tokens mapped through CSS custom properties (`--color-primary`, `--color-background`, `--color-surface`, etc.).

Administrators can customize brand colors, background hues, border radii, and dark mode palettes directly through the **Theme Editor (`/theme`)** without code modifications.

---

## 🛠️ Verification & Quality Checks

Run full workspace checks across all monorepo packages:

```bash
# Type-check all packages in parallel (7 packages)
pnpm type-check

# Build all applications for production
pnpm build
```

For detailed test flows covering both Stage 1 (Admin CMS) and Stage 2 (Public Portfolio), see the [Verification Runbook](docs/VERIFICATION-RUNBOOK.md).

---

## 📄 License & Attribution

Designed and engineered for **Paul Augustine Owoicho**. All content, branding, and case studies are authentic and reserved for Paul Augustine Owoicho.
