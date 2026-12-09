# Prompt 011 — Contact Messages, Inbox & Notification Subsystem

## 1. Objective
Implement the contact messaging and lead capture subsystem for the Paul Augustine Owoicho Portfolio CMS. This allows visitors and prospective clients to send inquiries from the future public frontend, and provides administrators with a full-featured inbox to manage, star, review, filter, reply, and archive inquiries.

## 2. Scope
- **Data Model:**
  - `contact_messages` table:
    - `id`: varchar(191) PRIMARY KEY
    - `name`: varchar(150) NOT NULL
    - `email`: varchar(255) NOT NULL
    - `subject`: varchar(255) NOT NULL
    - `message`: text NOT NULL
    - `status`: varchar(50) DEFAULT 'unread' NOT NULL ('unread' | 'read' | 'replied' | 'archived')
    - `isStarred`: boolean DEFAULT FALSE NOT NULL
    - `ipAddress`: varchar(100)
    - `userAgent`: text
    - `repliedAt`: timestamp
    - `createdAt`: timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
    - `updatedAt`: timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
- **Validation:**
  - `ContactMessageSubmitSchema`, `ContactMessageUpdateSchema`, `ContactMessageQuerySchema` in `@portfolio/validation`.
- **API Endpoints (`apps/api/src/routes/contact.ts`):**
  - Public submission: `POST /api/v1/contact` (validates input, captures IP, creates unread message, triggers email service interface).
  - Admin inbox:
    - `GET /api/v1/contact/messages` (with filters: status, isStarred, search; pagination; unread count summary).
    - `GET /api/v1/contact/messages/:id` (single message detail).
    - `PUT /api/v1/contact/messages/:id/status` (mark as unread, read, replied, archived; records audit log).
    - `PUT /api/v1/contact/messages/:id/star` (toggle star state).
    - `DELETE /api/v1/contact/messages/:id` (permanent delete; records audit log).
- **Admin UI:**
  - `ContactInboxPage.tsx`:
    - Filter tabs: All, Unread (with badge), Starred, Replied, Archived.
    - Search input.
    - Message list with status badges, star toggle, timestamps, and excerpt.
    - Slide-out / modal message viewer showing sender details, full message, one-click "Reply via Email" mailto link, and status dropdown.
  - Sidebar integration: Add "Contact Messages" with unread badge counter in `Sidebar.tsx`.
  - Route in `App.tsx`: `/messages`.

## 3. Files & Modules Likely Affected
- `apps/api/src/db/schema.ts`
- `packages/types/src/index.ts`
- `packages/validation/src/index.ts`
- `apps/api/src/routes/contact.ts`
- `apps/api/src/index.ts`
- `apps/admin/src/pages/ContactInboxPage.tsx`
- `apps/admin/src/components/layout/Sidebar.tsx`
- `apps/admin/src/App.tsx`

## 4. Security Considerations
- Input sanitization on all message fields.
- Honeypot validation support in public submission to filter spam bots.
- Rate-limiting consideration on public submission.
- Admin management endpoints strictly protected by `requireAuth`.

## 5. Acceptance Criteria
- [ ] Public endpoint accepts contact messages with validation.
- [ ] Admin can view inbox with status filters (unread, read, replied, archived) and star flags.
- [ ] Admin can mark messages as read/replied/archived and toggle starred status.
- [ ] Admin can reply directly via pre-filled mailto.
- [ ] Both API and Admin pass type-checks with 0 errors and production build succeeds.

## 6. Tests & Verification
- `pnpm --filter api type-check` (0 errors)
- `pnpm --filter admin type-check` (0 errors)
- `pnpm --filter admin build` (clean bundle)

