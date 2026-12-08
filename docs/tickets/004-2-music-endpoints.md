# 004-2 · /api/music/recent and /api/music/top on Vercel and in dev

Spec: [004](../specs/004-spotify-terminal-commands.md)   Status: done

## Change
- `api/_lib/spotify.ts`: `musicRecent()` and `musicTop(url)`:
  - validate `type` ∈ tracks|artists and `range` ∈ short_term|medium_term|long_term, else 400 `bad_request`;
  - call `/me/player/recently-played?limit=20` or `/me/top/{type}?time_range=…&limit=20`;
  - normalise to `MusicItem` (drop items with no `external_urls.spotify`; smallest image ≥ 64 px; never read
    `popularity`/`followers`); cap at 20;
  - 200 `cache-control`: recent `public, max-age=0, s-maxage=60, stale-while-revalidate=60`, top
    `public, max-age=0, s-maxage=3600, stale-while-revalidate=3600`.
- `api/music/recent.ts`, `api/music/top.ts` (new): one-line `GET(req)` adapters.
- `vite.config.ts` (refactor): the dev plugin matches nested paths (`/api/music/recent` → `api/music/recent.ts`),
  still only real files under `api/` and never `_lib`.
- Record the `vite.config.ts` change via `/refactor` (row in `docs/refactors/README.md`).

## Acceptance
- [x] `npm run dev`: `/api/music/recent` → 200 `{ items }` (≤ 20, `playedAt` set), with the 60 s header.
- [x] `/api/music/top?type=artists&range=long_term` → 200 with the 1 h header.
- [x] `?type=albums`, a missing `range`, and `/api/music/_lib` → 400 / 400 / not served.
- [x] `/api/github` and `/api/wakatime` still work in dev.

## Checks
- [x] lint · typecheck · build
- [x] browser: endpoints fetched from the dev page (no UI in this ticket, so no layout/theme check)
- [x] /code-audit clean

## Done
- `api/_lib/spotify.ts`: `musicRecent()`, `musicTop(url)`, query validation, normalising (`toTrack`,
  `toArtist`, `pickImage`), 20-item cap, cache headers. Only https `external_urls.spotify` links are kept;
  `popularity`/`followers` are never read.
- New `api/music/recent.ts`, `api/music/top.ts` (one-line `GET` adapters).
- `vite.config.ts`: dev plugin matches nested paths (refactor row in `docs/refactors/README.md`).
- Fake-Spotify script: recent → 200, 20 items from 27, item without a URL dropped, 64 px image picked,
  `playedAt` set, 60 s header; top artists → 200, `javascript:` URL dropped, artist with no images has no
  `imageUrl`, 1 h header, extra `utm` param ignored; unexpected shape → 502 `music_unavailable`;
  `albums`, missing range, `4w`, empty and `TRACKS` → 400 `bad_request`.
- Dev server (5174): see the refactor row. `.env.local` has no `SPOTIFY_*`, so the real Spotify path is
  **not verified** yet; the dev log showed `[music] not configured: SPOTIFY_CLIENT_ID missing`.
- lint, typecheck, build pass; `/code-audit` clean (19 files); no Spotify strings in `dist/`.
- Not checked: Vercel deployment (no push); real Spotify data.
