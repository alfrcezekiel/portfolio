# 002-2 · Worker: route /api to the shared handlers, with edge cache

Spec: [002](../specs/002-cloudflare-workers-deploy.md)   Status: done

## Change
- `worker/index.ts`:
  - `GET /api/github` → `GET` from `../api/github.js`; `GET /api/wakatime` → `GET` from `../api/wakatime.js`.
  - Known path, other method → `405` with `allow: GET`.
  - Unknown `/api/*` → `404` JSON `{ "error": "not_found", "message": "No such endpoint." }` (via `fail()`).
  - Anything else → `env.ASSETS.fetch(request)` (only reached if routing changes; assets normally answer first).
  - Cache: look up `caches.default` by the request URL; on miss call the handler, and if `status === 200`
    store a copy with `cache-control: public, max-age=600` via `ctx.waitUntil(cache.put(...))`. The response
    sent to the browser keeps the handler's own headers. Errors are never cached.
- If `"not_found"` is not in `ApiError["error"]`, add it in `src/lib/activity-types.ts`.
- No change to `api/*.ts` logic.

## Acceptance
- [x] With a `.dev.vars` holding `GITHUB_TOKEN`, `npm run cf:dev`: `/` loads the site, `/does-not-exist` serves
      the SPA, `/api/github` and `/api/wakatime` return the same JSON shape as `npm run dev`.
- [x] A second `/api/github` within 10 min is a cache hit (no new GitHub request in the Worker's log).
- [x] `POST /api/github` → 405; `/api/nope` → 404 JSON.
- [x] Without `GITHUB_TOKEN`: `/api/github` → 503 `not_configured`, not cached.

## Checks
- [x] lint · typecheck · build
- [x] browser: Cloudflare local preview at desktop + phone, light + dark, live cards render
- [x] /code-audit clean

## Done
- `worker/index.ts`: routes `/api/github` and `/api/wakatime` to the shared `GET()` handlers; 405 (`allow: GET, HEAD`)
  for other methods; 404 JSON for unknown `/api/*`; 200s stored in `caches.default` for 600 s (one entry per path,
  query ignored). The browser still gets the handler's own `cache-control`; an `x-edge-cache: HIT|MISS` header shows
  whether the edge answered.
- `src/lib/activity-types.ts`: `ApiError["error"]` gains `"not_found"` and `"method_not_allowed"` (the cards already
  show `message` for any code other than `not_configured`).
- Verified with `wrangler dev` (secrets from `.env.local`; no `.dev.vars` was created): `/` and `/does-not-exist` → 200 HTML;
  `/api/github` 200 MISS then HIT with the same JSON shape (53 weeks); `/api/wakatime` 200; `POST` → 405; `/api/nope` → 404.
  With an empty env file: `/api/github` → 503 `not_configured`, `no-store`, MISS both times (not cached).
- Browser (local Worker): live cards render at 1440 px and 375 px, light and dark (dark set via the `.dark` class),
  no horizontal scroll, no console errors.
- lint, typecheck, build, `wrangler deploy --dry-run` pass. `/code-audit` clean (15 files).
- Not verified: whether `caches.default` works on `*.workers.dev` in production. Cloudflare's docs only promise it
  on custom domains. If it doesn't, the site still works but every visit calls GitHub; check `x-edge-cache` after the
  first deploy. `npm run dev` (Vercel path) was not re-run; `api/` logic is unchanged and typecheck passes.
