# Prompt 015 — Public Contact Form & Interaction UX

## Objective

Deliver a comprehensive, interactive contact experience on the public frontend for **Paul Augustine Owoicho**.
This includes a robust, validated contact form with spam protection (honeypot), clear user feedback states (submitting, success message, error handling), contact details display (official email, location, availability status, expected response time), and a dedicated `/contact` page as well as the in-page anchor section (`#contact`) on the homepage.

---

## Scope

### 1. API Payload Alignment (`apps/web/src/lib/api.ts`)
- Update `ContactPayload` to strictly match the backend schema `ContactMessageSubmitSchema`:
  - `name: string`
  - `email: string`
  - `subject: string`
  - `message: string`
  - `honeypot?: string`
- Update `submitContact` to properly handle and return API responses and validation errors.

### 2. Interactive Contact Form Component (`apps/web/src/components/contact/ContactForm.tsx`)
- Form fields:
  - **Your Name** (required, max 150 chars)
  - **Email Address** (required, valid email)
  - **Subject** (required, e.g. "Project Inquiry", "Technical Consultation", "Career Opportunity")
  - **Message** (required, min 5 chars, max 5000 chars, expandable textarea)
  - **Hidden Honeypot Field** (`name="honeypot"`, hidden from CSS/screen readers via `tabIndex={-1}`, `autoComplete="off"`)
- Field-level validation and error indicators.
- Submission states:
  - **Idle**: Standard input fields with clean labels and focus rings.
  - **Submitting**: Disabled inputs, spinner on submit button ("Sending message...").
  - **Success**: Replaces form with a success card:
    - Checkmark icon.
    - Confirmation text: "Thank you for reaching out! Your message has been received."
    - "Send another message" reset button.
  - **Error**: Visible dismissible error banner highlighting API or network issues.

### 3. Contact Info & Details Card (`apps/web/src/components/contact/ContactInfoCard.tsx`)
- Displays verified portfolio information from CMS bootstrap:
  - **Email Address**: Direct `mailto:` link with copy-to-clipboard button.
  - **Location**: Derived from CMS profile (e.g. location, timezone).
  - **Availability Status**: Visual badge (e.g., "Available for contract & full-time roles").
  - **Response Time Guarantee**: Friendly note (e.g., "Usually replies within 24–48 hours").
  - **Social Profiles**: Direct links to Paul's GitHub, LinkedIn, and Twitter.

### 4. Upgrade Homepage Contact Section (`apps/web/src/components/blocks/ContactCTABlock.tsx`)
- Upgrades the homepage `#contact` section from a simple CTA button into a full 2-column contact section:
  - Left column: Contact info, availability, and message context.
  - Right column: Interactive `<ContactForm />`.

### 5. Dedicated Contact Page (`apps/web/src/pages/ContactPage.tsx`)
- Accessible at `/contact`.
- Full-page layout featuring the `<ContactInfoCard />` and `<ContactForm />`.
- Complete SEO metadata ("Contact | Paul Augustine Owoicho").
- Added to router in `apps/web/src/App.tsx`.

---

## Files Affected / Created

```
apps/web/src/
├── lib/
│   └── api.ts                         ← Updated (align ContactPayload with ContactMessageSubmitSchema)
├── components/
│   ├── contact/
│   │   ├── ContactForm.tsx            ← New (validated form, honeypot, success/error states)
│   │   └── ContactInfoCard.tsx        ← New (direct email, availability badge, response promise)
│   └── blocks/
│       └── ContactCTABlock.tsx        ← Updated (embed ContactForm & ContactInfoCard at #contact)
├── pages/
│   └── ContactPage.tsx                ← New (dedicated /contact page)
└── App.tsx                            ← Updated (add /contact route)
```

---

## Data Changes
None. Messages are stored in the existing `contact_messages` table and surfaced in the Admin Inquiries mailbox.

---

## API Changes
None. Submissions use the existing public endpoint `POST /api/v1/contact`.

---

## UI Changes
- The homepage `#contact` section now offers direct inline message sending rather than merely bouncing the user.
- A dedicated `/contact` page gives visitors a canonical URL to reach out.
- Instant visual feedback on form submit with animated checkmark on success.
- Consistent design system tokens (`bg-surface`, `border-border`, `text-primary`, etc.).

---

## Security Considerations
- **Honeypot protection**: Bots that fill in the hidden `honeypot` field will be accepted silently by the API without saving spam into PostgreSQL.
- **Client & Server validation**: Validates input on client before sending; backend enforces `ContactMessageSubmitSchema`.
- **Sanitized payload**: Strings trimmed, length bounded (max 5000 chars on message).

---

## Acceptance Criteria
1. Submitting valid form inputs (Name, Email, Subject, Message) creates a new record in `contact_messages` with status `'unread'`.
2. The honeypot field is invisible to regular users; any bot filling it receives a 200 without creating a database record.
3. Form shows field errors when required fields are missing or email is invalid.
4. On successful submission, the form displays the confirmation card and provides a "Send another message" reset button.
5. Direct email click opens `mailto:`, and the email copy button copies address to clipboard.
6. Visiting `/contact` renders the full contact page.
7. Visiting `/#contact` on the homepage scrolls down to the inline contact section.
8. `pnpm --filter web type-check` reports 0 TypeScript errors.
9. `pnpm --filter web build` builds cleanly.

---

## Tests / Checks
```bash
pnpm --filter web type-check
pnpm --filter web build
```
- Open `http://localhost:5174/contact`: Fill out the form and submit. Verify success state.
- Check Admin CMS (`http://localhost:5173/inquiries`): Verify the message appears in the inbox.

