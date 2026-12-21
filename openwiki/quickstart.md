---
type: guide
title: Quickstart and Task Routing
description: Entry point for the repository wiki. It says what the app is, how to run it, the main data flows, and which page to read for each kind of task.
tags: [quickstart, overview, routing, nextjs]
verified:
  - by: openwiki/0.10.1
    at: 2026-12-20T15:51:04.182Z
sources:
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-8bb6421bcc03f2844cccb544
    resource: repo://src/lib/contact/send-contact-email.ts
  - id: openwiki-source-5b931efa1a94baa30b880b1d
    resource: repo://src/lib/products/data.ts
  - id: openwiki-source-912a05cb2ad8b6d48298f0c4
    resource: repo://src/lib/supabase/client.ts
  - id: openwiki-source-b718d7d2166112b7d56cf79e
    resource: repo://supabase/migrations/20261217154448_init_ecommerce_schema.sql
generated: { by: "claude-code", at: "2026-12-20T15:51:04.182Z" }
---

# Quickstart and Task Routing

## What this is

A Thai-language storefront for "CodingThailand", built with Next.js 16 (App Router), React 19, Tailwind v4 and TypeScript. It has two live backends:

- **Supabase (Postgres)** provides the read-only product catalog (`/products`, `/products/[id]`), accessed with the public anon key.
- **Resend** delivers contact-form messages (`/contact`) to an admin inbox.

The home and about pages are static, and the home page's products are mock data. The database schema also defines customers, orders and an atomic `create_order` function, but no storefront code uses them yet: there is no cart, checkout or login.

This Next.js version has breaking changes from older releases. `CLAUDE.md` asks contributors to read `node_modules/next/dist/docs/` before changing routing, data fetching or server actions.

## Run it

```
npm install
npm run dev     # http://localhost:3000
npm test        # Vitest (jsdom)
npm run lint
npm run build
```

Put `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` to see the catalog. Add `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` and `CONTACT_TO_EMAIL` to make the contact form deliver. Details are in [Configuration](operations/configuration.md).

## Main flows at a glance

```
URL ?q&category&page&sort ──parse──▶ getProductListing() ──▶ Supabase (anon, RLS select)
                                                    └─▶ server-rendered grid + link-based controls

/contact form ──useActionState──▶ submitContactForm() ──▶ honeypot ▶ zod ▶ Resend email
```

## Where to read for a task

| If you are... | Read |
|---|---|
| Finding where a route, layout, font or shared component lives | [Application structure](architecture/app-structure.md) |
| Changing search, category filter, sort, pagination or empty states | [Product listing](workflows/product-listing.md) |
| Changing the product page, image URLs or price display | [Product detail](workflows/product-detail.md) |
| Touching the contact form, validation or email sending | [Contact form](workflows/contact-form.md) |
| Changing tables, RLS policies, grants or the Supabase client | [Supabase](integrations/supabase.md) |
| Setting environment variables, scripts, lint or the OpenWiki workflow | [Configuration](operations/configuration.md) |
| Writing or fixing tests, or using the fake Supabase helper | [Test suite](testing/test-suite.md) |

## Conventions worth knowing

- Use the `@/*` alias for `src/*` imports.
- Pages are server components, with `"use client"` only for interactive pieces.
- Raw database errors are wrapped before reaching the UI, and server-only secrets are never `NEXT_PUBLIC_`.
- Docs such as `docs/tech-stack.md` and part of `CLAUDE.md` predate the catalog, contact form and test setup. When prose and source disagree, trust the source.
- Requirements and design inputs live under `specs/`.
