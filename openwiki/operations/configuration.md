---
type: operations
title: Configuration, Tooling and Repository Operations
description: Environment variables and their server or client scope, npm scripts, build, lint and test configuration, repository docs and specs folders, and the OpenWiki setup including the scheduled update workflow.
tags: [configuration, environment, tooling, openwiki, operations]
verified:
  - by: openwiki/0.10.1
    at: 2026-12-20T15:51:04.182Z
sources:
  - id: openwiki-source-6d4b4e707b8d60b6ccfa3425
    resource: repo://.github/workflows/openwiki-update.yml
  - id: openwiki-source-2fda883e9b76745f69f487f7
    resource: repo://eslint.config.mjs
  - id: openwiki-source-3fd5c01ef7284822794be3fe
    resource: repo://src/app/products/error.tsx
  - id: openwiki-source-8bb6421bcc03f2844cccb544
    resource: repo://src/lib/contact/send-contact-email.ts
  - id: openwiki-source-912a05cb2ad8b6d48298f0c4
    resource: repo://src/lib/supabase/client.ts
  - id: openwiki-source-b58f839a189d87a7e1f37d39
    resource: repo://vitest.config.mts
generated: { by: "claude-code", at: "2026-12-20T15:51:04.182Z" }
---

# Configuration, Tooling and Repository Operations

## Environment variables

Nothing is checked in. `.gitignore` ignores `.env*` except `.env.example`, so values go in `.env.local` or the deployment environment.

| Variable | Scope | Used by |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | public | `getSupabaseClient()`, see [Supabase](../integrations/supabase.md) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | same |
| `RESEND_API_KEY` | server only | `sendContactEmail()`, see [contact form](../workflows/contact-form.md) |
| `CONTACT_FROM_EMAIL` | server only | same, the verified sender |
| `CONTACT_TO_EMAIL` | server only | same, the admin inbox |

Both failure modes are lazy. The Supabase client throws on first use if its variables are missing, and `sendContactEmail()` throws `Missing Resend environment variables` when called. Nothing is checked at import or build time. The `RESEND_*` and `CONTACT_*` variables must never get a `NEXT_PUBLIC_` prefix, or they would ship to the browser.

## Scripts

From `package.json`:

- `npm run dev`, `build` and `start` are the standard Next.js flow.
- `npm run lint` runs ESLint on the flat config in `eslint.config.mjs`. It extends `eslint-config-next` core-web-vitals and TypeScript rules, and ignores `.next`, `out`, `build`, `next-env.d.ts` and `.agents/**` (vendored agent skills).
- `npm test` runs `vitest run`, and `npm run test:watch` runs watch mode. See [test suite](../testing/test-suite.md).

## Build and language configuration

- `tsconfig.json` is strict, with the `bundler` module resolution and the `@/*` alias to `src/*`.
- `vitest.config.mts` uses `@vitejs/plugin-react`, the jsdom environment and global test APIs. It resolves the `@` alias through `resolve.tsconfigPaths`, and picks up `__tests__/**` and `src/**` test files.
- `next.config.ts` only sets `images.remotePatterns` for the Picsum hosts used by mock imagery.
- Tailwind v4 is configured in CSS (`src/app/globals.css`) through `@tailwindcss/postcss`, and there is no `tailwind.config`.

The project guide in `CLAUDE.md` warns that this Next.js version differs from older releases, and tells contributors to read `node_modules/next/dist/docs/` before changing routing or data-fetching code. One example is `src/app/products/error.tsx`, which receives `unstable_retry` instead of the older `reset`.

## Documentation and specs

- `specs/` holds the design inputs: `db-spec.md`, the ER diagram, `contact-us-spec.md`, seed SQL, and a spec-driven bundle for the public storefront (spec, user stories, tasks and validation screenshots). The product listing's requirement IDs (for example FR-08 for empty states) come from there.
- `docs/` holds `work-log.md` (Thai, dated), `tech-stack.md` and a TypeScript review of `src/lib`.
- Some prose is out of date relative to the code. `docs/tech-stack.md` says there is no test runner, and the architecture note in `CLAUDE.md` says no e-commerce features exist. Both predate the Vitest setup, the catalog and the contact form, so trust the source.

## OpenWiki

This wiki is generated and maintained by OpenWiki.

- `AGENTS.md` and `CLAUDE.md` tell agents to treat the wiki as optional, just-in-time context, and not to preload it.
- `openwiki/INSTRUCTIONS.md` holds the wiki goal. Generated pages, `.claims` and run state under `openwiki/` are owned by OpenWiki and should not be hand-edited.
- `.github/workflows/openwiki-update.yml` is a daily (08:00 UTC) and manual workflow. It installs a pinned `openwiki`, runs `openwiki code --update --print`, deletes the transient `openwiki/.run.json`, and opens a `docs: update OpenWiki` pull request on branch `openwiki/update` containing `openwiki`, `AGENTS.md`, the workflow file and `CLAUDE.md`. As of the work log of 2026-12-20 it was not yet committed, and its configured provider (`openai-chatgpt`) uses a browser login that has no unattended equivalent, so CI credentials must be supplied before it can run.

## Related pages

- [Quickstart](../quickstart.md)
- [Supabase](../integrations/supabase.md)
- [contact form](../workflows/contact-form.md)
