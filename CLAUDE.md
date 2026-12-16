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

There is no test setup yet (no test runner is configured or listed in `package.json`).

## Architecture

This is a fresh, unmodified `create-next-app` scaffold (Next.js 16.2.10, React 19, App Router) — no e-commerce features have been built yet despite the repo name. Current state:

- `src/app/` — App Router root. `layout.tsx` defines the root HTML shell and loads the Geist fonts; `page.tsx` is the default starter homepage.
- `src/app/globals.css` — global styles, imported by the root layout. Tailwind v4 is wired in via `@tailwindcss/postcss` (see `postcss.config.mjs`) — no `tailwind.config` file is used (v4 uses CSS-based config).
- `public/` — static assets referenced by the starter page (svg logos).
- Path alias `@/*` maps to `src/*` (see `tsconfig.json`).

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

This repository uses OpenWiki for recurring code documentation. Start with `openwiki/quickstart.md`, then follow its links to architecture, workflows, domain concepts, operations, integrations, testing guidance, and source maps.

The scheduled OpenWiki GitHub Actions workflow refreshes the repository wiki. Do not hand-edit generated OpenWiki pages unless explicitly asked; prefer updating source code/docs and letting OpenWiki regenerate.

<!-- OPENWIKI:END -->
