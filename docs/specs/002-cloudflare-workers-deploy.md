# 002 · Deploy to Cloudflare Workers alongside Vercel

Status: approved
Date: 2026-12-08

## Problem
The portfolio deploys only to Vercel. The owner wants the same site live on Cloudflare Workers too
(dashboard: "Workers & Pages"), built from the same repo on every push to `main`. Today a Cloudflare
build has no `wrangler.jsonc`, so the Worker gets an auto name, and the two live feeds (`/api/github`,
`/api/wakatime`) would 404 there, because they are Vercel Node functions.

## Scope
- In:
  - `wrangler.jsonc` at the root: Worker name `aelfricezekielamor`, static assets from `dist/`, SPA fallback, empty `previews` block for PR builds.
  - `worker/index.ts`: a small Worker that sends `GET /api/github` and `GET /api/wakatime` to the
    **existing** `GET()` handlers in `api/`, and everything else to the static assets.
  - Edge caching on Cloudflare that matches Vercel's (10 min fresh), using the Workers Cache API.
  - `tsconfig.worker.json` + generated `worker-configuration.d.ts` so `npm run typecheck` covers the Worker.
  - `wrangler` as a dev dependency; scripts `cf:dev`, `cf:deploy`, `cf:types`.
  - Docs: a "Deploy" section in `README.md` and a Cloudflare note in `.env.example`.
- Out:
  - Any change to the Vercel setup, the `api/` handler logic, or the site's UI.
  - A custom domain on Cloudflare (it runs at `aelfricezekielamor.<account>.workers.dev` until one is added).
  - Legacy Cloudflare Pages projects (Workers with static assets is Cloudflare's current path).

## Design
- **One codebase, two adapters.** `api/github.ts` and `api/wakatime.ts` stay the single source of the
  logic. Vercel calls their `GET()` directly; `worker/index.ts` imports the same `GET()`s. No copy.
- **Routing in `wrangler.jsonc`:**
  ```jsonc
  {
    "$schema": "node_modules/wrangler/config-schema.json",
    "name": "aelfricezekielamor",
    "main": "worker/index.ts",
    "compatibility_date": "2026-12-01",
    "compatibility_flags": ["nodejs_compat"],
    "assets": {
      "directory": "./dist",
      "binding": "ASSETS",
      "not_found_handling": "single-page-application",
      "run_worker_first": ["/api/*"]
    },
    "observability": { "enabled": true },
    "previews": {}
  }
  ```
  Static files never wake the Worker; only `/api/*` does.
- **Secrets:** the handlers read `process.env.GITHUB_TOKEN`. With `nodejs_compat` and a compatibility date
  after 2025-04-01, Cloudflare fills `process.env` from the Worker's secrets, so no handler change is needed.
- **Worker behaviour:** `GET /api/github` → `github.GET()`, `GET /api/wakatime` → `wakatime.GET()`,
  any other method on those → `405`, unknown `/api/*` → `404` JSON `{ "error": "not_found", "message": "No such endpoint." }`.
  A 200 response is put in `caches.default` for 600 s; later requests within that window are served from
  the cache. Errors are never cached (they already carry `no-store`).
- **Cloudflare build settings** (dashboard → Worker → Settings → Build): build command `npm run build`,
  deploy command `npx wrangler deploy`, production branch `main`.
- **UI:** unchanged on both platforms; phone/desktop and light/dark are the same build.
- **States:** missing `GITHUB_TOKEN` on Cloudflare → existing `503 not_configured` and the card's existing
  error state; upstream failure → existing `502`.

## Data and security
- No new data.
- Secrets: `GITHUB_TOKEN` only, set on Cloudflare with `npx wrangler secret put GITHUB_TOKEN` (or the
  dashboard as type *Secret*), never in `wrangler.jsonc` and never as a `vars` entry. Locally `cf:dev`
  reads `.dev.vars`, which must be git-ignored.
- `.wrangler/` (local state) is git-ignored.
- Private data check: nothing new is exposed; the Worker returns only what the Vercel functions return.

## Accessibility and motion
No UI change. Nothing to add.

## Acceptance criteria
- [ ] Pushing `main` produces a Cloudflare deployment named `aelfricezekielamor`, and Vercel still deploys as before.
- [ ] A pull-request branch builds a Cloudflare Preview without errors.
- [ ] On the Cloudflare URL: the site loads, a deep link (e.g. `/does-not-exist`) serves `index.html`,
      and `/api/github` and `/api/wakatime` return the same JSON shape as on Vercel.
- [ ] A second `/api/github` request within 10 minutes is a cache hit (no GitHub call).
- [ ] `POST /api/github` → 405; `/api/nope` → 404 JSON.
- [ ] `npm run cf:dev` serves the built site and both endpoints locally.
- [ ] `.dev.vars` and `.wrangler/` are git-ignored; no secret in any committed file.
- [ ] `npm run dev` and the Vercel functions behave exactly as before.
- [ ] `npm run lint`, `npm run typecheck` and `npm run build` pass
- [ ] `/code-audit` is clean

## Decisions
- **Workers with static assets, not Pages:** Cloudflare's dashboard is "Workers & Pages", but new projects
  are steered to Workers; the message the owner saw (`set "name" in wrangler.jsonc`) is the Workers flow.
- **Reuse handlers via `process.env` (nodejs_compat)** rather than passing `env` in: keeps `api/` untouched,
  so Vercel cannot regress.
- **Cache API in the Worker:** Cloudflare does not cache Worker responses on `s-maxage` by itself; without
  this every visit would call GitHub.
- **Worker name `aelfricezekielamor`:** the owner's choice, matching the Vercel address. A Worker can't be served on
  `*.pages.dev` (Pages only), so the address is `aelfricezekielamor.<account>.workers.dev`.
- **Empty `previews` block:** Workers Builds runs `npx wrangler preview` for non-production branches, and that
  command requires the block. Previews get `GITHUB_TOKEN` from the Previews Base secret, not from production.

## Open questions
- None blocking. A custom domain for the Cloudflare copy can be a later spec.

## Changelog
- 2026-12-08: Worker renamed `portfolio` → `aelfricezekielamor`; added `"previews": {}` after the first PR build
  failed with "missing a `previews` block".
