---
type: workflow
title: Contact Form Submission Flow
description: End-to-end flow of the /contact page, from the client form using useActionState through the server action, honeypot, zod validation and Resend email delivery, including error handling and user-facing messages.
tags: [contact, server-actions, zod, resend, forms]
verified:
  - by: openwiki/0.10.1
    at: 2026-12-20T15:51:04.182Z
sources:
  - id: openwiki-source-a3837c86d8c1fa2811949546
    resource: repo://src/app/contact/actions.ts
  - id: openwiki-source-5526fed8bcfcca457d64ff27
    resource: repo://src/components/contact/contact-form.tsx
  - id: openwiki-source-952dfb6c29b1090cb2c59099
    resource: repo://src/lib/contact/constants.ts
  - id: openwiki-source-11fe80b132fe4cfcffeb215f
    resource: repo://src/lib/contact/schema.ts
  - id: openwiki-source-8bb6421bcc03f2844cccb544
    resource: repo://src/lib/contact/send-contact-email.ts
generated: { by: "claude-code", at: "2026-12-20T15:51:04.182Z" }
---

# Contact Form Submission Flow

`/contact` (`src/app/contact/page.tsx`) shows a contact-info panel next to a form. A submission is validated on the server and emailed to a site admin with Resend. Nothing is stored in a database.

## Flow

1. **Client form** (`src/components/contact/contact-form.tsx`, a client component) binds `useActionState(submitContactForm, INITIAL_STATE)` to a `<form noValidate>`. Fields are `name`, `email`, `subject`, `message` and a hidden `company` honeypot.
2. **Server action** `submitContactForm(prevState, formData)` in `src/app/contact/actions.ts` reads each field as a string, with a non-string value treated as an empty string. A direct POST with missing fields therefore yields field errors, not an exception.
3. **Honeypot check**: if `company` is non-blank, the action logs a warning and returns the normal success state without validating or sending anything. A bot gets no signal that it was caught.
4. **Validation**: `parseContactForm()` in `src/lib/contact/schema.ts` trims every field once, then validates with a zod schema: name 2-100 characters, a valid email, subject 3-150, message 10-2000. It never throws, and returns `fieldErrors` via `z.flattenError`. On failure the action returns `status: "error"` with `fieldErrors` and the raw `values`, so the form can repopulate.
5. **Delivery**: `sendContactEmail()` in `src/lib/contact/send-contact-email.ts` reads `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` and `CONTACT_TO_EMAIL` at call time and throws if any is missing. It sends a plain-text email to the admin address with `replyTo` set to the visitor's address and the subject `[CodingThailand Contact] <subject>`.
6. **Result**: success returns a Thai confirmation promising a reply within 1-2 business days. Any thrown error is logged server-side (using `error.cause` when present) and the visitor sees only a generic failure message, with their input preserved.

## Error handling details

`sendContactEmail` separates two failure modes. A network-level throw is caught and rethrown as `Failed to send contact email` with the original as `cause`. A rejected send is returned by Resend as a `{ error }` value, which is rethrown the same way. Either way the action collapses it into the generic message, so provider details and configuration problems never reach the browser.

## UI behavior

- Field errors render under their input with `role="alert"`, `aria-invalid` and `aria-describedby`. The banner is used only for success or a non-field error, and failure banners add a `mailto:` fallback to `SUPPORT_EMAIL` (`src/lib/contact/constants.ts`). That address is a display-only fallback and is unrelated to the server-only `CONTACT_TO_EMAIL`.
- The `role="status"` live region stays mounted while empty, because screen readers often skip a region that appears with its text already inside.
- On success the form is reset in an effect. After a failure, inputs are repopulated from `state.values` through `defaultValue`.
- The submit button is disabled while the action is pending and reads "กำลังส่ง...".
- Inputs are plain elements styled with the shared `fieldClassName`, not the Base UI `Input`. Base UI warns when `defaultValue` changes across renders, which happens on every failed re-submit.
- The honeypot is moved off-screen and removed from tab order. It is not `sr-only`, since screen readers would announce it.

## Extension notes

To add a field, extend `ContactFormField` in `types.ts`, the zod schema, the action's value read, the email body builder and the field list in the form. The server schema is the source of truth for limits, and `maxLength` on inputs only mirrors them.

## Related pages

- [Configuration](../operations/configuration.md) for the three server-only environment variables
- [Test suite](../testing/test-suite.md) for action, schema, email and form tests
- Original requirements: `specs/contact-us-spec.md`
