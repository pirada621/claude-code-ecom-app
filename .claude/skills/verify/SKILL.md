---
name: verify
description: Run the storefront and check a change in a real browser. Use when verifying UI changes in this repo.
---

# Verifying the storefront

- Start: `npx next dev -p 3107` (background). Wait until `curl http://localhost:3107/` returns 200.
- Drive: headless Chrome over CDP from a Node 22 script (built-in `WebSocket`), launched with
  `--headless=new --remote-debugging-port=0 --user-data-dir=<temp dir>`. Keep the script outside the repo.
- Check desktop (1280) and mobile (390, via `Emulation.setDeviceMetricsOverride`); probe 320 for overflow.
- After a click that navigates, wait several seconds: dev compiles each route on first visit.
- Without `.env.local`, Supabase-backed pages such as `/products` log "environment variables are not
  configured". `/`, `/about` and `/contact` work without it.
