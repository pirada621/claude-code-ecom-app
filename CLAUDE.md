# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Commands

- `npm run dev` — start the dev server (http://localhost:3000)
- `npm run build` — production build
- `npm run start` — run the production build
- `npm run lint` — run ESLint (flat config via `eslint.config.mjs`)

- `npm test` — run the Vitest suite once
- `npm run test:watch` — run Vitest in watch mode

Tests live in `__tests__/` (Vitest + Testing Library, jsdom, config in `vitest.config.mts`).

## Architecture

The CodingThailand storefront: Next.js 16.2.10, React 19, App Router, Tailwind v4, Supabase. The UI is mostly in Thai.

- `src/app/` — routes: home, `products` (listing and `[id]` detail), `collections` (`[id]`, `new`, `sale`), `about`, `contact` (server action in `actions.ts`), `help/*` and `legal/*`. `account`, `cart`, `orders` and `wishlist` are still "coming soon" placeholders.
- `src/components/` — `ui/` (base components), `layout/` (header, footer, theme toggle), `products/`, `contact/`.
- `src/lib/products/` — product queries (`data.ts`), search params, sale pricing and image URLs.
- `src/lib/contact/` — contact form schema and email sending.
- `src/lib/mock-data.ts` — static content still used by the home page. The home page also uses `src/components/product-card.tsx`, which is separate from `src/components/products/product-card.tsx`.
- `src/lib/theme.ts` — light/dark mode; the script runs from `layout.tsx` before hydration.
- `supabase/migrations/` — database schema.
- `src/app/globals.css` — global styles. Tailwind v4 is wired in via `@tailwindcss/postcss` (see `postcss.config.mjs`) — no `tailwind.config` file is used (v4 uses CSS-based config).
- Path alias `@/*` maps to `src/*` (see `tsconfig.json`).
- `docs/work-log.md` — dated daily work log (in Thai).

Since the App Router structure, conventions, and APIs may differ from the Next.js you were trained on, consult `node_modules/next/dist/docs/01-app/` (getting-started, guides, api-reference) before adding routes, layouts, data fetching, or server actions.

## Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public Supabase project URL, used by the anon client in `src/lib/supabase/client.ts` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Supabase anon/publishable key |
| `RESEND_API_KEY` | Server-only. Resend API key used by `src/lib/contact/send-contact-email.ts` to send the `/contact` form's notification email |
| `CONTACT_FROM_EMAIL` | Server-only. Verified sender address for contact-form emails (e.g. `CodingThailand <noreply@yourdomain.com>`; use `onboarding@resend.dev` in development) |
| `CONTACT_TO_EMAIL` | Server-only. Admin inbox that receives contact-form submissions |

The three `RESEND_*`/`CONTACT_*` variables must never get a `NEXT_PUBLIC_` prefix — they're read lazily inside `sendContactEmail()`, not at module scope, and are never sent to the client. No `.env.example` is checked in since `.gitignore` ignores `.env*` entirely; set these directly in `.env.local` or the deployment environment.

<!-- OPENWIKI:START -->

## OpenWiki

@AGENTS.md

<!-- OPENWIKI:END -->
