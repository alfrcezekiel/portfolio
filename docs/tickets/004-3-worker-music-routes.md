# 004-3 · Worker: music routes, query-aware cache key, TTL from s-maxage

Spec: [004](../specs/004-spotify-terminal-commands.md)   Status: done

## Change
- `worker/index.ts` (refactor, via `/refactor`):
  - routes `/api/music/recent` and `/api/music/top`; handlers now receive the `Request`.
  - cache key = path + only `type` and `range` (in that order, when present); other query keys ignored.
  - edge TTL = the handler's `s-maxage` (fallback 600), replacing the fixed `EDGE_TTL`; still 200s only.
- No change to `wrangler.jsonc` (`run_worker_first: ["/api/*"]` already covers the new paths).

## Acceptance
- [x] `npm run cf:dev` (8787): both endpoints return the same JSON and headers as `npm run dev`.
- [x] `?type=tracks&range=short_term` and `?type=tracks&range=long_term` are separate cache entries;
      `&utm=x` shares the first one's entry.
- [x] Errors are never put in the cache; `/api/github` still caches for 600 s.
- [x] Note in *Done*: on `*.workers.dev` the Cache API is a no-op in production.

## Checks
- [x] lint · typecheck · build
- [x] browser: n/a (no UI); endpoints exercised with curl against `npm run cf:dev`
- [x] /code-audit clean

## Done
- `worker/index.ts`: route table with `{ handler, keyParams }`; handlers receive the `Request`; cache key =
  path + `type`/`range`; edge TTL from the handler's `s-maxage`. See the refactor rows in `docs/refactors/README.md`.
- Created a local, git-ignored `.dev.vars` (copied `GITHUB_TOKEN` and the three `SPOTIFY_*` lines from `.env.local`).
- `npm run cf:dev` on 8787, **real Spotify data**: recent and top (tracks short/long, artists medium) → 200 with
  20 items and art; same `cache-control` as Vercel; separate entries per range, `utm` and parameter order share
  one; `recent` expired ~60 s after being stored, `top` still HIT; 400/404/405 as expected; github still caches.
- lint, typecheck, build pass; `/code-audit` clean (21 files).
- On `*.workers.dev` the Cache API is a no-op in production: `x-edge-cache` will always read `MISS` there until a
  custom domain is added. Not checked: a deployed Worker (no push).
