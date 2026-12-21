---
type: testing
title: Test Suite and Test Helpers
description: How the Vitest and Testing Library suite is organized, which behaviors each test file pins down, and how the fake Supabase client and contact fixtures isolate the data and email layers.
tags: [testing, vitest, testing-library, mocks]
verified:
  - by: openwiki/0.10.1
    at: 2026-12-20T15:51:04.182Z
sources:
  - id: openwiki-source-5bb854067e1b9e59cbe871e0
    resource: repo://__tests__/app/contact-actions.test.ts
  - id: openwiki-source-919b92ef32fbe5489d34675f
    resource: repo://__tests__/app/products-pages.test.tsx
  - id: openwiki-source-3178a71f88039981287e4aee
    resource: repo://__tests__/helpers/fake-supabase.ts
  - id: openwiki-source-38d791c32d91abbf86ab1a78
    resource: repo://__tests__/lib/send-contact-email.test.ts
generated: { by: "claude-code", at: "2026-12-20T15:51:04.182Z" }
---

# Test Suite and Test Helpers

Run everything with `npm test` (`vitest run`), or `npm run test:watch`. Tests live under `__tests__/`, mirroring `src/`. Test names are written in Thai. The setup is described in [configuration](../operations/configuration.md). The default environment is jsdom, with global test APIs so Testing Library cleans up between tests.

## Layout

| Area | Files | What they pin down |
|---|---|---|
| Pure logic | `lib/query-params.test.ts`, `lib/format-and-image.test.ts`, `lib/contact-schema.test.ts` | URL parsing and href building, price and image formatting, contact validation |
| Data layer | `lib/products-data.test.ts` | The exact PostgREST requests that `src/lib/products/data.ts` sends |
| Email | `lib/send-contact-email.test.ts` | Env-driven sender, `replyTo`, error wrapping |
| Server action | `app/contact-actions.test.ts` | Honeypot, validation, generic failure message |
| Pages | `app/products-pages.test.tsx` | Listing and detail pages rendered end to end against a fake database |
| Components | `components/contact/contact-form.test.tsx`, `components/products/*` | Accessible form state, empty states, search-form navigation |

## Helpers

**`helpers/fake-supabase.ts`** builds a *real* `@supabase/supabase-js` client whose `fetch` is replaced. Each request is recorded as `{ method, table, params }`, and a caller-supplied `reply` function returns status, body and an optional `count`. The count is returned as a `Content-Range: */<count>` header, the way PostgREST reports totals. Because the real client builds the request, tests assert actual query parameters (filters, ordering, limit and offset) rather than mocked method calls. Page tests then exercise the same code path as production.

**`helpers/contact.ts`** exports `validContactInput`, a valid Thai-language contact payload shared by the schema, email and action tests.

## How layers are isolated

- **Pages** (`products-pages.test.tsx`) mock `@/lib/supabase/client` so `getSupabaseClient()` returns the fake client, and stub `useRouter` from `next/navigation`. The async server component is called directly and its output passed to `render()`. Route-level concerns such as the 404 for a missing product are asserted without a running server.
- **Contact action** tests run in the `node` environment (per-file `@vitest-environment node` comment), because `FormData` and server-only behavior are used. They mock `sendContactEmail`, and spy on `console.warn` and `console.error` to confirm the honeypot is logged and failures never leak details.
- **Email** tests replace the `resend` module with a class exposing `emails.send`, and use `vi.stubEnv` for the three env variables. Resend returning `{ error }` and the network throwing both produce a thrown error with a `cause`.

## Behaviors worth knowing are covered

- A listing is fetched in one request that includes the first image and the total count, with pagination expressed as offsets.
- `%`, `_` and `*` typed by a visitor are searched literally.
- An out-of-range page (`PGRST103`) triggers a recount with the same filters instead of an error.
- Database errors surface as `ProductQueryError` without raw details.
- Search input is trimmed, capped at 100 characters, stripped of NUL, and falls back to defaults for bad `sort` and repeated parameters; ids must be positive and fit in int4.
- The contact form keeps a live region present from first render, binds field errors to inputs, retains values after a failed send, and disables the submit button while sending.

There is no end-to-end browser test in the repo. For interactive checks use the `verify` skill instructions in the project's agent setup.

## Related pages

- [product listing](../workflows/product-listing.md)
- [contact form](../workflows/contact-form.md)
