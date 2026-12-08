# 004 · Spotify listening in a Music Taste section

Status: approved
Date: 2026-12-08

## Problem
The owner's portfolio shows live GitHub and WakaTime activity, but nothing about the music they listen to. A
visitor or recruiter has no way to see it. This spec adds a **Music Taste** section with the owner's recently
played tracks, top tracks and top artists from Spotify, working the same on Vercel and on the Cloudflare
Worker copy (spec 002).

## Scope
- In:
  - A new section **08 · Music Taste** between Live activity and Contact, with three Spotify cards headed
    **Recently played**, **Top tracks** and **Top artists**, and one range switch for both top lists.
  - Nav entry `music`, palette Navigate item and `g m` shortcut, like the other sections.
  - Two endpoints, the same on both platforms:
    `GET /api/music/recent` and `GET /api/music/top?type=tracks|artists&range=short_term|medium_term|long_term`.
  - One shared Spotify module (Web APIs only), thin adapters for Vercel (`api/music/*.ts`) and the Worker.
- Out:
  - Now playing, playlist embeds, Last.fm or any other music source.
  - Any stored copy of Spotify data: no KV, D1, Vercel KV/Blob, database, file or "last known data" snapshot.
  - Typed commands in the hero terminal: its prompt bar stays the button that opens the command palette.
  - A separate "Music" palette group (the Navigate item and `g m` cover it).
  - A custom domain for the Worker (still `*.workers.dev`; see Decisions).

## Design

### How the two deployments run it (what exists today)
- **Site:** Vite 7 + React 19 SPA, not Next.js. No `vercel.json`: Vercel detects Vite and turns every file in
  `api/` into a Node function that exports a Web-standard `GET(request): Response`. Nested folders map to
  nested routes, so `api/music/recent.ts` → `/api/music/recent`.
- **Cloudflare:** a Worker (`worker/index.ts`, `wrangler.jsonc`) serving `dist/` as static assets; only
  `/api/*` runs the Worker, which imports the same `GET()`s from `api/`. Not Pages Functions, not OpenNext.
  `nodejs_compat` fills `process.env` from Worker Secrets.
- **Local:** `npm run dev` runs `api/*.ts` through the `vercel-api-in-dev` plugin in `vite.config.ts`
  (reads `.env.local`); `npm run cf:dev` runs `wrangler dev` (reads `.dev.vars`). Both files are already
  git-ignored (`.env.*` and `.dev.vars*` in `.gitignore`).

### Files
| File | New / changed | What |
|---|---|---|
| `api/_lib/env.ts` | new | `readEnv(name, bindings?)`: the Worker `env` binding if given, else `globalThis.process?.env`. No `node:` imports. |
| `api/_lib/spotify.ts` | new | The whole Spotify logic: token exchange + in-memory cache, upstream fetch with 5 s timeout, normalising, error classification and logging, `musicRecent(bindings?)` and `musicTop(url, bindings?)` that return a `Response`. Web APIs only (`fetch`, `Request`, `Response`, `URL`, `AbortSignal.timeout`, `btoa`). |
| `api/music/recent.ts` | new | `export const GET = (req: Request) => musicRecent()` |
| `api/music/top.ts` | new | `export const GET = (req: Request) => musicTop(new URL(req.url))` |
| `src/lib/music-types.ts` | new | `MusicItem`, `MusicList`, `MusicError` (shared by `api/` and `src/`; added to `tsconfig.api.json` include). |
| `src/data/music.ts` | new | Range map and labels, section copy, privacy text, card copy, Spotify profile URL. |
| `src/components/music/SpotifyCard.tsx` | new | The Spotify card (5 rows, "Show all 15", loading and offline states). |
| `src/components/sections/MusicTaste.tsx` | new | The section: range switch, three cards, privacy line. |
| `src/assets/spotify/Spotify_Full_Logo_RGB_Green.webp` | new (owner supplied) | Official full logo (icon + wordmark), supplied by the owner. |
| `src/data/portfolio.ts`, `src/lib/shortcuts.ts`, `src/lib/palette-items.ts`, `src/App.tsx` | changed | `music` section id, nav link, heading `08 · spotify --me`, Contact → 09, `g m`, Navigate sub-line, section mounted. |
| `worker/index.ts` | changed | Routes for both endpoints; handlers get the `Request`; cache key keeps the validated query; edge TTL read from the handler's `s-maxage`. |
| `vite.config.ts` | changed | Dev plugin matches nested paths (`/api/music/recent` → `api/music/recent.ts`). |
| `.env.example` | changed | Three new empty `SPOTIFY_*` lines and where to set them. |

### API contract
- `GET /api/music/recent` → `200 { items: MusicItem[] }` (≤ 15, newest first, `playedAt` set).
- `GET /api/music/top?type=tracks|artists&range=short_term|medium_term|long_term` → `200 { items }` (≤ 15).
  Missing or other values → `400 { "error": "bad_request" }`. Unknown query keys are ignored.
- `MusicItem = { name: string; artists?: string[]; album?: string; imageUrl?: string; url: string; playedAt?: string }`.
  `url` is the item's `external_urls.spotify`; items without one are dropped. `popularity` and `followers`
  are never read.
- `imageUrl`: the smallest image ≥ 64 px wide from `album.images` (tracks) or `images` (artists); omitted if none.
- Other methods → 405 (Worker already does this; the Vercel file only exports `GET`).

### Spotify calls (`api/_lib/spotify.ts`)
- Token: `POST https://accounts.spotify.com/api/token`, body `grant_type=refresh_token&refresh_token=…`,
  header `Authorization: Basic base64(id:secret)`. Cache `{ token, expiresAt }` in module memory until
  60 s before `expires_in`. One in-flight exchange is shared by concurrent requests.
- Data: `GET https://api.spotify.com/v1/me/player/recently-played?limit=15` and
  `GET https://api.spotify.com/v1/me/top/{tracks|artists}?time_range=…&limit=15`.
- A 401 from a data call drops the cached token, refreshes once and retries once.
- Every upstream call uses `AbortSignal.timeout(5000)`.

### Failures
Every failure returns `{ "error": "music_unavailable" }` with `cache-control: no-store`, logs one line with
`console.warn`, and never includes a token, the upstream body or a header value.

| Upstream | Status to browser | Log line (`[music] …`) |
|---|---|---|
| A `SPOTIFY_*` variable missing | 503 | `not configured: SPOTIFY_REFRESH_TOKEN missing` (name only) |
| Token 400 `invalid_grant` | 503 | `token 400 invalid_grant: refresh token expired or revoked, re-authorise` |
| Token 400/401 `invalid_client` | 503 | `token 401 invalid_client: client id/secret wrong or app deleted` |
| Data 403 | 503 | `api 403: possible Premium lapse (Development Mode) or user removed from app allowlist` |
| Data 401 after the retry | 503 | `api 401 after refresh: token rejected, re-authorise` |
| 429 (token or data) | 503 + `retry-after` passed through | `token\|api 429: rate limited, retry-after 30s` |
| 5xx | 502 | `api 503: Spotify server error` |
| Timeout | 504 | `timeout after 5000ms (token\|api)` |
| Network error / bad JSON | 502 | `fetch failed (token\|api)` / `bad response shape` |

Only the `error` field of the token endpoint's JSON is read, to tell `invalid_grant` from `invalid_client`.

### Caching
- `recent` 200: `cache-control: public, max-age=0, s-maxage=60, stale-while-revalidate=60`.
- `top` 200: `cache-control: public, max-age=0, s-maxage=3600, stale-while-revalidate=3600`.
- Errors: `no-store` (never cached on either platform).
- **Vercel:** the CDN honours `s-maxage` / `stale-while-revalidate` per URL (query included).
- **Cloudflare:** the Worker stores 200s in `caches.default` for the handler's `s-maxage` (instead of the fixed
  600 s it uses today; `github`/`wakatime` keep 600 s because their handlers already send `s-maxage=600`).
  Cache key = path + only `type` and `range`, in that order. On `*.workers.dev` the Cache API is a no-op, so
  until a custom domain exists only the access-token cache applies there.
- Access tokens live only in function/isolate memory. Nothing else is kept.

### Music Taste section (`MusicTaste.tsx`)
- `<Section id="music">` with the usual heading: `08 · $ spotify --me` / **Music Taste**. Contact becomes `09`.
  Nav label `music` (after `activity`), shortcut `g m`, palette Navigate item "Music Taste" with sub-line
  "Recent plays, top tracks and artists".
- **Range switch** (top lists only): three buttons "4 weeks", "6 months", "All time" in a group labelled
  "Time range for top tracks and artists", `aria-pressed` on the chosen one, 44px tall, default 4 weeks.
  Map: `4w → short_term`, `6m → medium_term`, `all → long_term`; card titles "Top tracks · last 4 weeks" etc.
- **Three cards**: "Recently played", "Top tracks · …", "Top artists · …". Desktop (≥ 1024 px) three columns,
  tablet two (Top artists below), phone one column; the switch sits right of the heading on desktop and full
  width on phones.
- Each card fetches on its own once the section is near the viewport (`useInView`), so one failing list
  doesn't hide the others. Changing the range refetches only the two top lists.
- **States inside each card**: loading `fetching from Spotify…`; error `music service offline — try again later`;
  empty `Nothing here yet.`; data → 5 rows and a **Show all 15** / **Show fewer** button (`aria-expanded`).
- **Privacy line** under the cards (small, muted): `This shows my own Spotify listening data, fetched live from
  Spotify. Nothing is stored: the host's CDN keeps a copy for at most an hour, then drops it. Nothing about you
  is sent to Spotify.`
- The rest of the page never depends on this section: a failed or slow fetch only changes its own card.

### Spotify card (`SpotifyCard.tsx`)
- A distinct block: background `#000000`, radius 8px, padding 16px, font
  `"Helvetica Neue", Helvetica, Arial, sans-serif`, text `#FFFFFF`, secondary `#B3B3B3`, divider `#282828`,
  link hover `#1ED760`. Pure black lets it use the **green full logo** unchanged. The card is the same in the
  light and dark site themes.
- Header: the official full logo (icon + wordmark) at `height: 24px; width: auto` (≥ 70 px wide, never
  stretched or recoloured), `alt="Spotify"`; then the title on the right: "Recently played", "Top tracks ·
  last 6 months", "Top artists · all time".
- List: `<ol>` of 5 rows, up to 15 after "Show all 15". Each row is one link (`<a href={url} target="_blank" rel="noopener noreferrer">`,
  min-height 48px) with: rank number (top lists) or relative time in `<time dateTime>` (recent, e.g. "12 min
  ago"); art `<img>` 40×40 (48×48 from `sm`), `width`/`height` set, `loading="lazy"`, `border-radius: 4px`,
  `object-fit: contain`, no filter/overlay/animation; the title exactly as given; artists joined by ", " (and
  album for recent) in secondary colour. Titles and sub-lines are one line with ellipsis and carry the full
  text in `title`. Rows without `imageUrl` show no art (no placeholder).
- Footer: `LISTEN ON SPOTIFY` link (uppercase, bold, 44px target) to the owner's profile from
  `src/data/music.ts`, plus "(opens in a new tab)" screen-reader text — like every link in the card.
- Empty list (e.g. no plays yet): the header plus `Nothing here yet.` and the footer link.

## Data and security
- New data: the owner's recently played tracks and top tracks/artists, fetched live on request. No
  visitor data is sent anywhere; no Spotify data reaches any AI/LLM feature (the site has none).
- Secrets: `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN`, read only in `api/` via
  `readEnv`. Locally in `.env.local` (Vite) and `.dev.vars` (wrangler), both already ignored; in Vercel →
  Environment Variables; on Cloudflare as Worker Secrets (and `wrangler preview base-config secret put …` for
  previews). Never `VITE_`, never in `src/`, never in `wrangler.jsonc` `vars`.
- Responses and logs never contain a token, a `Basic` header, or an upstream body.
- Private data check: no phone number, no references, no GPS, no other people's data (only the owner's own
  listening; artist and track names are public catalogue data).

## Accessibility and motion
- The section is a normal `Section` (focus target for nav and palette, `data-reveal` heading).
- Range switch: real `<button>`s with `aria-pressed`, inside `role="group"` with a label; visible focus.
- Each card is a `<section>` labelled by its `<h3>`; loading / offline lines sit in `role="status"`.
- "Show all 15" is a `<button aria-expanded>`; focus stays on it after expanding.
- Every card row and the footer link are keyboard-reachable links, ≥ 44px tall, with visible focus.
- Contrast: `#FFFFFF` and `#B3B3B3` on `#000000` both pass AA.
- No animation is added beyond the existing `data-reveal`, which already respects `prefers-reduced-motion`.

## Acceptance criteria
- [x] The hero prompt bar opens the command palette on click/tap, exactly as before spec 004.
- [x] A **Music Taste** section (08) sits between Live activity and Contact (09), reachable from the side nav,
      the palette's Navigate group and `g m`.
- [x] It shows three cards headed Recently played, Top tracks and Top artists, 5 rows each, "Show all 15"
      expands to ≤ 15; every row links to Spotify; each card ends with `LISTEN ON SPOTIFY`.
      *2026-12-09: link text restored to `LISTEN ON SPOTIFY`; the cap is 15 (owner's call), verified on both
      targets ("Show all 15").*
- [x] The range switch (4 weeks / 6 months / All time) refetches both top lists with
      `range=short_term|medium_term|long_term`; Recently played doesn't refetch.
- [x] `/api/music/top?type=albums&range=short_term` → 400 `{"error":"bad_request"}` on both platforms.
- [x] With a bad `SPOTIFY_REFRESH_TOKEN`, both endpoints return 503 `{"error":"music_unavailable"}`, `no-store`,
      the log shows `[music] token 400 invalid_grant…`, each card shows the offline line, and the rest of the
      page still works.
- [ ] 200 responses carry `s-maxage=60` (recent) / `s-maxage=3600` (top); a second Vercel request shows
      `x-vercel-cache: HIT`.
      *Headers verified locally on both targets; `x-vercel-cache: HIT` needs a Vercel deployment.*
- [x] The card shows the official green full logo on `#000000`, sans-serif text, art with 4px radius and no
      crop/filter; long titles end in "…" and show the full text on hover.
- [x] Works the same under `npm run dev` (port 5173) and `npm run cf:dev` (port 8787).
- [x] `grep -r "SPOTIFY_" src dist` finds nothing; no `VITE_SPOTIFY`.
- [x] Checked at phone and desktop width, light and dark.
      *2026-12-09: phone light added (375 px: no sideways scroll, cards 343 px on `#000000`, `g m` lands at 80 px;
      contrast on the page: privacy line and switch 7.4:1, chosen switch 5.18:1, heading 16.96:1).*
- [x] `npm run lint`, `npm run typecheck` and `npm run build` pass
- [x] `/code-audit` is clean

## Decisions
- **A Music Taste section, not hero commands** (owner's choice, 2026-12-08 refactor): the hero bar stays the
  palette button. One range switch for both top lists; 5 rows per card with "Show all 15" (owner's choices).
- **No Next.js / OpenNext**: the site is a Vite SPA, so two thin adapters (Vercel file route, Worker route
  table) call one shared module, as `github`/`wakatime` already do.
- **`readEnv` takes an optional bindings object** but the Worker keeps relying on `nodejs_compat`'s
  `process.env` today, so handlers stay `GET(request)` on both platforms; the bindings path exists for a future
  Worker without `nodejs_compat`.
- **Errors are `no-store`**, not a few seconds: Vercel's CDN doesn't cache 5xx anyway, and the Worker already
  never caches errors (spec 002).
- **Cloudflare edge cache is a no-op on `*.workers.dev`** (owner accepted); it starts working once a custom
  domain is added.
- **The owner downloads the logo** from Spotify's design guidelines and commits it; Claude doesn't fetch it
  (downloads need the owner's OK, and the guidelines page sets the terms). `simple-icons`' Spotify mark is
  icon-only and not the official asset, so it isn't used.
- **Changes to existing files** (nav data, palette items, `worker/index.ts`, `vite.config.ts`) are recorded
  through `/refactor` with a row in `docs/refactors/README.md`.

## Changelog
- 2026-12-08: accessibility: a short `role="status"` summary replaces the `role="log"` output region, so a
  screen reader doesn't read 20 card rows aloud (ticket 004-6).
- 2026-12-08 (refactor): moved from typed hero commands to a **Music Taste** section with three headed cards and
  one range switch; the hero bar is the palette button again; typed commands, the parser and the palette
  "Music" group are out of scope. Tickets: 004-7 dropped, 004-9 and 004-10 added. The `role="status"` note
  above applied to the old terminal output.
- 2026-12-09: lists hold **15** items, not 20 (owner's choice): Spotify is asked for `limit=15` and each card
  offers "Show all 15". The 20-row screen-reader note above is history.
