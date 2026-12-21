---
type: architecture
title: Application Structure and Routing
description: How the Next.js App Router tree, root layout, shared layout and UI components, fonts and styling fit together, and which pages use mock data versus live Supabase data.
tags: [architecture, nextjs, app-router, layout, routing]
verified:
  - by: openwiki/0.10.1
    at: 2026-12-20T15:51:04.182Z
sources:
  - id: openwiki-source-50a18d054b596a7ed0eeffb0
    resource: repo://next.config.ts
  - id: openwiki-source-8d46e58add4326fa55236087
    resource: repo://src/app/layout.tsx
  - id: openwiki-source-01afbbf49552967677fd17eb
    resource: repo://src/app/page.tsx
  - id: openwiki-source-16fc6b00f8ad2dd793603459
    resource: repo://src/app/products/(listing)/page.tsx
  - id: openwiki-source-baa1d7137dabacde01d18101
    resource: repo://src/components/newsletter-form.tsx
  - id: openwiki-source-b0318d74500abdad3639288e
    resource: repo://src/lib/mock-data.ts
generated: { by: "claude-code", at: "2026-12-20T15:51:04.182Z" }
---

# Application Structure and Routing

The app is a Next.js 16 App Router project (`src/app/`) with React 19, Tailwind v4 and shadcn-style UI primitives. The storefront is branded "CodingThailand" and its copy is mostly Thai.

## Route map

| Route | File | Data source |
|---|---|---|
| `/` | `src/app/page.tsx` | Static mock data from `src/lib/mock-data.ts` |
| `/about` | `src/app/about/page.tsx` | Static content |
| `/products` | `src/app/products/(listing)/page.tsx` | Live Supabase query, see [product listing](../workflows/product-listing.md) |
| `/products/[id]` | `src/app/products/[id]/page.tsx` | Live Supabase query, see [product detail](../workflows/product-detail.md) |
| `/contact` | `src/app/contact/page.tsx` + `actions.ts` | Server action to Resend, see [contact form](../workflows/contact-form.md) |
| not found | `src/app/not-found.tsx` | Static |

`/products` is split in two. `(listing)` is a route group, so it adds no URL segment. It holds the listing page and its `loading.tsx`. `products/error.tsx` sits one level up, so it covers both the listing and the detail route.

Only the product routes read from the database. The home page imports `categories`, `heroSlide`, `perks`, `products`, `promo` and `stories` from `src/lib/mock-data.ts`. Its `products` are a separate mock set, rendered by the older `src/components/product-card.tsx`. That card is distinct from `src/components/products/product-card.tsx`, which renders Supabase-backed items. Mock images come from `picsum.photos` through a seed helper in `mock-data.ts`. `next.config.ts` allowlists that host in `images.remotePatterns`.

## Root layout

`src/app/layout.tsx` wraps every page in the same shell:

- `<html lang="th">` carries five font CSS variables. They are Fraunces, Geist, Geist Mono, Noto Serif Thai and Noto Sans Thai, all loaded via `next/font/google`.
- `globals.css` chains each Latin face to a matching Thai face, so Thai glyphs fall back correctly: `--font-sans` and `--font-heading`.
- The body is a flex column: a skip-link, `SiteHeader`, `<main id="main">` holding the page, then `SiteFooter`. All of it sits inside `TooltipProvider`.
- Metadata uses a title template, `%s · CodingThailand`. Child pages such as `/products` set only a short `title`.
- The viewport declares `colorScheme: "light"` and a cream `themeColor`. The palette is light-only.

## Components

- `components/layout/site-header.tsx` is a client component. It uses `usePathname` for active-link state, with sheet and navigation-menu primitives for mobile and desktop nav.
- `components/layout/site-footer.tsx` is a server component embedding the client-side `NewsletterForm` and `SocialLinks`.
- `components/ui/*` holds the primitives: button, badge, card, checkbox, chip, input, navigation-menu, radio-group, separator, sheet and tooltip. They are built on `@base-ui/react` with `class-variance-authority`, and `cn()` from `src/lib/utils.ts` merges class names.
- `components/products/*` holds the catalog UI: search form, category filter, sort control, pagination, empty state and card.
- `components/contact/*` holds the contact form and info panel.

Pages are server components by default. `"use client"` is limited to interactive pieces: the header, the newsletter form, and the contact and product search forms.

## Things to know

- The newsletter form is client-only UI; it fakes a 700 ms server response and sends nothing to a backend.
- Adding a new live-data page should reuse the pattern in `src/lib/products/data.ts`: a typed function that takes an injectable Supabase client.

## Related pages

- [product listing](../workflows/product-listing.md), [product detail](../workflows/product-detail.md), [contact form](../workflows/contact-form.md)
- [configuration](../operations/configuration.md) for build and style tooling
