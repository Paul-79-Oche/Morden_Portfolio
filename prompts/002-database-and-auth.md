# Prompt 002 — Database & Authentication

**Status:** Pending approval  
**Date:** 2026-10-06  
**Author:** Engineering Agent

---

## Objective

Establish the PostgreSQL database foundation and server-side authentication layer for the Paul Augustine Owoicho Portfolio CMS.

This prompt sets up the database schema, ORM, migrations, and the core authentication/authorization APIs required before the Admin Shell can be built.

---

## Scope

1. **Database Setup**: Configure Drizzle ORM for PostgreSQL (intended for Neon).
2. **Core Schema**: Define initial Drizzle schemas for `users` and `sessions`.
3. **Database Scripts**: Add migration generation and execution scripts to `apps/api`.
4. **Authentication Service**: Implement password hashing (e.g., using `argon2` or `bcrypt`) and secure session management.
5. **API Routes**: Create endpoints for login, logout, and session validation (`POST /auth/login`, `POST /auth/logout`, `GET /auth/me`).
6. **Authorization Guard**: Create a Fastify hook/plugin to protect admin routes.
7. **Environment Variables**: Update `.env.example` with required database and authentication variables.
8. **Admin App API Client Stub**: Create a basic TanStack Query / Axios setup in the admin app to consume the auth endpoints.

---

## Files / Modules Affected

### `apps/api`

```
package.json                  (add dependencies: drizzle-orm, pg, bcrypt/argon2, fastify cookies, etc.)
drizzle.config.ts             (new: Drizzle configuration)
src/
  db/
    index.ts                  (new: database connection)
    schema.ts                 (new: users and sessions tables)
  plugins/
    auth.ts                   (new: Fastify plugin for session verification)
  routes/
    auth.ts                   (new: login, logout, me routes)
  services/
    auth.service.ts           (new: password hashing and session logic)
  index.ts                    (update: register plugins and routes)
  config.ts                   (update: load DB and auth env vars)
.env.example                  (update: add DB URL and session secrets)
```

### `packages/types`

```
src/index.ts                  (update: add User, Session, and Auth API types)
```

### `packages/validation`

```
src/index.ts                  (update: add LoginRequest schema)
```

### `apps/admin`

```
package.json                  (add dependencies: @tanstack/react-query, axios)
src/
  lib/
    api.ts                    (new: configured Axios instance)
  hooks/
    useAuth.ts                (new: React Query hooks for auth state)
```

---

## Data Changes

- **New Tables**:
  - `users`: id, email, password_hash, name, role, created_at, updated_at
  - `sessions`: id, user_id, expires_at

---

## API Changes

- `POST /api/v1/auth/login` (accepts email/password, sets secure HttpOnly cookie)
- `POST /api/v1/auth/logout` (clears cookie)
- `GET /api/v1/auth/me` (returns current authenticated user or 401)

---

## UI Changes

None directly in this prompt, but the `apps/admin` codebase will be prepared with `@tanstack/react-query` to consume the auth API in Prompt 003 (Admin Shell).

---

## Technology Versions

| Package | Purpose |
|---|---|
| `drizzle-orm` / `drizzle-kit` | ORM and migration generation |
| `postgres` or `pg` | PostgreSQL driver |
| `bcrypt` | Password hashing |
| `@fastify/cookie` | Session cookie management |
| `@tanstack/react-query` | Admin app server state management |
| `axios` | Admin app HTTP client |

---

## Security Considerations

- Passwords must be strongly hashed using bcrypt or similar.
- Sessions must use secure, HTTP-only cookies to prevent XSS.
- The authentication guard must reject requests without valid sessions.
- No sensitive data (like password hashes) should ever be returned by the API.

---

## Acceptance Criteria

- [ ] `pnpm install` succeeds after adding new dependencies.
- [ ] Database schema can be generated using `drizzle-kit`.
- [ ] API server starts successfully with the new database configuration.
- [ ] `POST /auth/login` correctly verifies credentials and issues a cookie.
- [ ] `GET /auth/me` correctly identifies a logged-in user using the cookie.
- [ ] Unauthorized requests to protected routes return `401 Unauthorized`.
- [ ] Admin app builds successfully with the new API client utilities.

---

## Architectural Decisions Requiring Interpretation

1. **Authentication Method**: Standard secure HTTP-only cookies are recommended for first-party Admin CMS applications over raw JWTs in local storage.
2. **Database Driver**: The `postgres` (postgres.js) driver is commonly paired with Drizzle for Neon DB due to its lightweight nature and support for serverless environments.
3. **Password Hashing**: `bcrypt` is standard, though `argon2` is also acceptable. We will use `bcrypt` for simplicity unless specified otherwise.

---

## Open Questions

1. Do you have a local PostgreSQL database to test against, or should we use a mock/SQLite for local development until Neon is provisioned? (Using Neon/Postgres is required by `AGENTS.md`, but local dev might need a local DB instance or a Neon dev branch).
2. Should we seed an initial admin user automatically during migrations, or will that be handled by a separate script?
