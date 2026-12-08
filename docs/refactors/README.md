# Refactor log

Every `/refactor` appends a table here (see `.claude/skills/refactor/SKILL.md`), newest at the bottom.

## 2026-12-06 · Palette scrolling, scroll motion, side nav, hero photo

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | function | `src/lib/motion.ts` (`startSmoothScroll`) | Lenis handled every wheel/touch event, even inside dialogs | Dialogs and the `cmdk` list are excluded via Lenis `prevent` | palette list could not scroll on desktop or phone | Yes — palette list scrolls; page behind stays still | browser: wheel down/up desktop + 375px, tap item jumps to section |
| 2 | function | `src/lib/motion.ts` (`startReveal`) | reveal played once, then stopped observing | resets when fully off-screen; rises from below, drops from above when scrolling up; stagger from the nearest element | animation on scroll back and forth | Yes — sections re-animate both ways | browser: 7 elements revealed "from top" after scrolling up |
| 3 | function | `src/hooks/useActiveSection.ts` | IntersectionObserver band (20–45%) | per-frame check against a reading line at 30% of the viewport | side nav lagged when scrolling up | No — same return value, updates sooner | browser: 4 one-frame mismatches in 151 scroll samples |
| 4 | component | `src/components/HeroPortrait.tsx` | 253px cut-out | 380w / 760w upscaled cut-out with `srcSet` + `sizes` | photo looked soft, edges in dark theme | Yes — sharper photo | browser: light + dark, desktop |
| 5 | style | `.gitignore` | only `*.local` env files ignored | `.env`, `.env.*` ignored, `.env.example` kept | a plain `.env` could be committed | No | `git check-ignore` |

Callers updated: none needed (signatures unchanged). Follow-ups: test a finger swipe in the palette on a real phone. `/code-audit`: clean (66 files).

## 2026-12-06 · Favicon: photo instead of terminal glyph

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | style | `public/favicon.ico`, `public/favicon-32.png` | — | round head crop of the photo on an orange accent disc (16/32/48 px, light sharpening at small sizes) | owner wants their picture in the browser tab | Yes — tab icon is the photo | preview on light and dark tab bars at 16/32 px; served 200 in dev |
| 2 | style | `public/icon-192.png`, `public/apple-touch-icon.png` | — | head-and-shoulders crop, 192 px (Android) and 180 px opaque (iOS home screen) | high-resolution icon for phones | Yes — home-screen icon is the photo | served 200 in dev; not checked: on a real phone |
| 3 | data | `index.html` `<head>` | one `<link rel="icon">` to `/favicon.svg` | `.ico` + 32 px PNG + 192 px PNG + `apple-touch-icon` links | browsers pick the best size; Safari ignores SVG favicons | No — links only | build output contains all four files |
| 4 | style | `public/favicon.svg` | `❯ _` terminal glyph | deleted | no longer referenced | No | `grep` finds no other reference |

Callers updated: `index.html` only (nothing else referenced the favicon). Follow-ups: check the icon on the deployed site after the next deploy, browsers cache favicons hard. `/code-audit`: clean (70 files).

## 2026-12-06 · Fix: live activity API crashed on Vercel (ERR_MODULE_NOT_FOUND)

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | function | `api/github.ts`, `api/wakatime.ts`, `api/_lib/heat.ts`, `api/_lib/respond.ts` | extensionless relative imports (`"../src/data/live"`) | explicit `.js` extensions (`"../src/data/live.js"`) | `"type": "module"` makes Vercel run the functions as native ESM, and Node's ESM loader needs full file names; the dev server hid this | Yes — `/api/github` and `/api/wakatime` return data in production instead of crashing | compiled to JS and imported with plain Node: both 200 with real data (was `ERR_MODULE_NOT_FOUND`); dev server both 200 |
| 2 | function | `scripts/strava-import.ts` | extensionless relative imports | `.js` extensions | same tsconfig now enforces it | No | script starts and prints its usage |
| 3 | style | `tsconfig.api.json` | `module`/`moduleResolution`: `ESNext`/`bundler` | `NodeNext`/`NodeNext` | type check now fails (TS2835) on an extensionless import, before it can ship | No | removed one extension on purpose: typecheck failed with TS2835; restored |

Callers updated: none (same exports and responses). Follow-ups: confirm both cards on the live site after the deploy. `/code-audit`: clean (6 files).

## 2026-12-07 · Palette close moved the page (Lenis stop → lock)

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | function | `src/lib/motion.ts` (`startSmoothScroll`) | `lenis.stop()` / `start()` while a dialog locks the page | `lenis.lock()` / `unlock()` | `stop()` adds `overflow: clip` to `<html>`; removing it after Radix released its lock moved the page up ~42 px on every palette or drawer close | Yes — closing the palette leaves the page where it was | 3 open/close cycles: drift 0 (was −42 px each); palette list wheel down/up works, page still; wheel on backdrop doesn't scroll the page |

Callers updated: none. Follow-ups: none. `/code-audit`: clean (13 files).

## 2026-12-07 · Theme reveal starts at the click point

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | component | `src/components/palette/CommandPalette.tsx` (`revealOriginFor`, `onPointerUp`) | circle started at the chosen row's centre | starts at the exact click/tap point on that row; keyboard: the row's icon (`data-palette-icon`) | the palette is centred, so the row's centre looked like the screen centre | Yes — the circle visibly grows from where you clicked in the palette | 1440 px click at the row's right end → (959, 553); Enter → icon (427, 230); 375 px tap → (80, 736) |
| 2 | spec | `docs/specs/001-theme-circular-reveal.md` | "centred on where the chosen row was" | "centred on the exact click/tap point; keyboard: the row's icon" | spec follows the change | No | — |

Callers updated: none (`onAction` signature unchanged). Follow-ups: none. `/code-audit`: clean (14 files).

## 2026-12-07 · Theme reveal starts inside the palette (spec 001 change)

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | spec | `docs/specs/001-theme-circular-reveal.md` | palette closes, then the reveal starts from the row's centre | palette stays open, the reveal starts at the exact press point, the palette closes after | owner: the circle looked like it started at the centre, not in the palette | Yes — design | spec Design, Acceptance, Decisions and Changelog updated |
| 2 | component | `src/components/palette/CommandPalette.tsx` (`select`, `revealOriginFor`) | `toggle-theme` deferred to `onCloseAutoFocus`, origin = row centre | runs at once; origin = pointer-up point on the row, or the row icon for keyboard; closes when the action's promise settles | as above | Yes — the palette stays visible during the 600 ms reveal | click (384, 203) → centre (384.0, 203.0); Enter → icon (347, 217.5); 375 px tap (300, 120) → (300, 120) |
| 3 | function | `src/lib/theme-transition.ts`, `src/index.css` | CSS `@keyframes` reading `--reveal-x/y/r` on `<html>` | `element.animate()` on `::view-transition-new(root)` with explicit values; returns a promise | no reliance on CSS variables reaching the view-transition layers | No visual change in Chromium | keyframes read back from the running animation |
| 4 | function | `src/context/ui-provider.tsx` (`onAction`) | returned nothing | returns the reveal's promise for `toggle-theme` | lets the palette close when the reveal ends | No | as #2 |

Callers updated: `CommandPalette` (only caller of `onAction`). Follow-ups: try it in Firefox/Safari and in a normal browser window. `/code-audit`: clean (14 files).

## 2026-12-08 · Theme reveal follows the cursor; Strava routes paginate by three rows

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | function | new `src/lib/pointer.ts` (`currentPointer`) | — | page-wide `pointermove/down/up` listener; returns the mouse/pen position, or a tap point for 1 s | the reveal should start under the cursor | No on its own | used by #2 |
| 2 | component | `src/components/palette/CommandPalette.tsx` (`revealOriginFor`) | pointer-up point if on the row, else the row icon (keyboard) | the cursor position for click **and** Enter; tap point on touch; row icon only with no pointer | owner on Brave saw the circle start away from the cursor (bottom-left) | Yes — the circle starts under the cursor even when choosing with Enter | pane: hover (1120, 672) then Enter → circle at (1120, 672). Brave 158 (owner's browser, before this change): click (1200, 252) → circle (1200, 252); Enter → row icon (667, 252) |
| 3 | spec | `docs/specs/001-theme-circular-reveal.md` | keyboard: row icon | keyboard: cursor, row icon as fallback | as #2 | Yes | Changelog updated |
| 4 | component | `src/components/activity/StravaCard.tsx` (`RunGrid`, new `Pager`, `pageItems`) | 16 routes per page; "← Newer · n / m · Older →" only when > 1 page | 3 full rows per page (2/3/4 columns → 6/9/12 routes); "← Previous", numbered page buttons in the middle (current highlighted, `aria-current`), "Next →"; ellipsis past 7 pages; page clamped on resize; pager always shown | owner wanted 3 rows and numbered pagination | Yes — layout and pager | 375 px: 2 cols, 6 tiles, "Previous 1 2 Next"; Next → 5 tiles, Next disabled; "1" and Previous work. 700 px: 3 cols, page 2 = 2 tiles. 1280 px: 4 cols, 11 tiles, 1 page, both edges disabled; dark theme pager screenshot |
| 5 | function | new `src/hooks/useGridColumns.ts` | — | current column count from `matchMedia`, matching the grid's breakpoints | page size follows the visible columns | No | as #4 |

Callers updated: none outside these files. Follow-ups: re-test the reveal in Brave by eye (the extension can't screenshot during a view transition). Not checked: the ellipsis path (needs more than 7 pages; there are 11 routes). `/code-audit`: clean (17 files).

## 2026-12-08 · Theme reveal from the bottom-left; palette stays open after toggling

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | component | `src/components/palette/CommandPalette.tsx` (`select`) | reveal from the mouse cursor (row icon with no pointer); palette closed when the reveal ended | reveal from the viewport's bottom-left `{ x: 0, y: innerHeight }`; palette stays open; focus returns to the search input | owner wants a fixed bottom-left start and to toggle repeatedly | Yes — fixed start corner; palette no longer closes on "Toggle theme" | 1280×800: click → `circle(0px at 0px 800px)` → `circle(1510px …)`, screenshot shows the circle growing from the bottom-left; palette open after, label flipped; second toggle with Enter from the same palette, same origin; typing after the click goes into the input. 375×812 tap → `(0, 812)`, palette open, input focused |
| 2 | function | `src/lib/pointer.ts` | cursor tracker | deleted | no longer used | No | `grep` finds no references; build passes |
| 3 | spec | `docs/specs/001-theme-circular-reveal.md` | start at cursor; palette closes after | bottom-left; palette stays open | as #1 | Yes | Changelog entry added |

Callers updated: none (`onAction` signature unchanged). Follow-ups: none. Not checked: Firefox/Safari. `/code-audit`: clean.

## 2026-12-08 · Cloudflare PR builds fail; Worker renamed

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | data | `wrangler.jsonc` | no `previews` block | `"previews": {}` | PR builds run `npx wrangler preview`, which exits with "missing a `previews` block" | Yes — PR branches now build a Cloudflare Preview | `wrangler preview` locally: old config → same error as CI; new config → Preview created at `feat-cloudflare-workers-aelfricezekielamor.<sub>.workers.dev`; `/` 200, `/does-not-exist` 200, `/api/wakatime` 200, `/api/github` 503 (no Preview secret yet) |
| 2 | data | `wrangler.jsonc` | `"name": "portfolio"` | `"name": "aelfricezekielamor"` | owner wants the Worker named like the Vercel site; `*.pages.dev` isn't available to Workers | Yes — address `aelfricezekielamor.<sub>.workers.dev` | the dashboard Worker is already named `aelfricezekielamor` (Preview API calls hit it); `wrangler deploy --dry-run`; types unchanged |
| 3 | spec | `docs/specs/002-cloudflare-workers-deploy.md` | name `portfolio`, no previews | new name, `previews` block, PR-build criterion, Changelog | as #1–2 | Yes | read through |
| 4 | data | `README.md` (Deploy) | name `portfolio`; rename in one place | new name; rename in both places; Preview URL; `wrangler preview base-config secret put GITHUB_TOKEN`; no `pages.dev` for Workers | as #1–2 | No (docs) | read through |

Callers updated: none (the name isn't used in code). Follow-ups: owner sets the Previews Base `GITHUB_TOKEN`
secret. Not checked: a Cloudflare-hosted PR build (needs a push). Note: the local `wrangler preview` check ran
logged in, so it updated the real `feat/cloudflare-workers` Preview. `/code-audit`: clean (3 files).

## 2026-12-08 · Dev API plugin serves nested routes (ticket 004-2)

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | function | `vite.config.ts` (`vercelApiInDev`) | matched one segment only: `/api/<name>` → `api/<name>.ts` | matches one or more segments: `/api/music/recent` → `api/music/recent.ts`, like Vercel's nested file routes; segments still can't start with `_` or contain dots | spec 004's `/api/music/*` endpoints must run under `npm run dev` | No for existing routes (dev only) | dev server: `/api/github`, `/api/wakatime` 200 as before; `/api/music/recent` and `/api/music/top?type=tracks&range=short_term` reach the handlers (503 `music_unavailable`, no local Spotify vars); bad query → 400; `/api/music/nope` and `/api/music/_lib` fall through to the SPA |

Callers updated: none (only `npm run dev` uses it). Follow-ups: none. Note: Vite itself serves `/api/_lib/*.ts`
source in dev (it did before this change too); no secrets are in those files and production doesn't serve them.
`/code-audit`: clean (19 files).

## 2026-12-08 · Worker: music routes, query-aware cache key, TTL from s-maxage (ticket 004-3)

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | function | `worker/index.ts` (`ROUTES`) | path → `() => Promise<Response>`; handlers got no request | path → `{ handler(request), keyParams? }`; adds `/api/music/recent` and `/api/music/top` | `top` reads `type`/`range` from the request | Yes — two new endpoints on Cloudflare | `npm run cf:dev` with real Spotify: recent 200 (20 items), top tracks/artists 200; `albums` → 400; `/api/music/nope` → 404; POST → 405; `/` 200 |
| 2 | function | `worker/index.ts` (new `cacheUrl`) | one cache entry per path, query ignored | path + only the route's `keyParams` (`type`, `range`, fixed order) | different ranges must not share an entry; `utm` must not split it | Yes for `/api/music/top`; github/wakatime unchanged (no keyParams) | `short_term` MISS → `&utm=x` HIT → reordered params HIT → `long_term` MISS |
| 3 | function | `worker/index.ts` (new `edgeTtl`) | fixed `EDGE_TTL = 600` | the handler's `s-maxage` (60 recent, 3600 top, 600 github/wakatime), fallback 600 | each endpoint keeps its own lifetime, like Vercel | Yes for music only | `/api/github` MISS → HIT as before; `recent` expired ~60 s after it was stored while `top` stayed HIT; errors (400) never cached |

Callers updated: none (the Worker is the entry point). Follow-ups: the Cache API does nothing on `*.workers.dev`,
so production edge caching on Cloudflare waits for a custom domain (spec 004, accepted). `/code-audit`: clean (21 files).

## 2026-12-08 · Hero prompt bar runs commands (ticket 004-6)

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | component | `src/components/HeroTerminal.tsx` | prompt bar was a button that opened the palette ("Type a command…" / "Tap to search…") | a `<form>` + `<input aria-label="Terminal command">` running `help`, `recent`, `top-tracks`, `top-artists`, `privacy`, `clear`; last 3 commands kept; Escape clears; unknown text prints `command not found: …` and opens the palette prefilled; the `Ctrl K`/`⌘K` hint is now its own button (from `sm`); a `role="status"` sr-only line announces results | spec 004 | Yes — the bar is now typed into instead of opening the palette on click/tap | desktop 1280 + phone 375, dark; help, top-tracks 6m, top-artists all, `--range 1y` (no request), privacy, Escape, clear, unknown → palette with "projects", Esc → focus back in the input; forced 503 → offline line, rest of page fine; no console errors |
| 2 | function | `src/context/ui.ts`, `src/context/ui-provider.tsx` (`openPalette`) | `openPalette(trigger?)` | `openPalette(trigger?, query?)`; any other open resets the query to "" | prefill the palette with an unknown command | No for existing callers (`NavParts`, header button, ⌘K) | Ctrl K after a prefilled open → empty search |
| 3 | component | `src/components/palette/CommandPalette.tsx` | search reset to "" on open | reset to the new `initialSearch` prop (default "") | as #2 | No unless a query is passed | as #2 |
| 4 | spec | `docs/specs/004-spotify-terminal-commands.md` | output area `role="log"` `aria-live` | separate sr-only `role="status"` line with short summaries | a live log would read all 20 card rows aloud | Yes — announcements are shorter | Changelog entry |

Callers updated: none needed (`openPalette`'s new argument is optional). Not checked: a real screen reader;
Safari/Firefox. `/code-audit`: clean (30 files).

## 2026-12-08 · Spotify moves to a Music Taste section; hero bar opens the palette again (tickets 004-9, 004-10)

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | spec | `docs/specs/004-spotify-terminal-commands.md` | Spotify via typed hero commands | **Music Taste** section; hero bar unchanged; 004-7 out of scope; Changelog entry | owner wants a section with headed lists and the old hero click back | Yes | read through |
| 2 | component | `src/components/HeroTerminal.tsx` | input running commands; `Ctrl K` as its own button | restored to the pre-004 file (one button that opens the palette) | owner: clicking "Type a command…" must open the palette | Yes — click/tap opens the palette again | `git diff` empty; click → palette open, search empty |
| 3 | function | `src/context/ui.ts`, `ui-provider.tsx`, `CommandPalette.tsx` | `openPalette(trigger?, query?)`, `initialSearch` | restored (`openPalette(trigger?)`) | only the hero input used the prefill | No | `git diff` empty; Ctrl K still opens an empty palette |
| 4 | component | `src/components/terminal/TerminalOutput.tsx`, `src/lib/terminal-commands.ts` | command output and parser | deleted | no typed commands any more | Yes — no `help`/`recent`/… in the hero | no imports left; build passes |
| 5 | data | `src/data/music.ts` | help lines, usage / not-found copy, input placeholders | removed; added `musicRangeOptions`, `musicPreviewCount = 5`, show all / fewer, switch label, `musicEndpoint()`; privacy text no longer says "when you run a command" | section copy | — | build |
| 6 | data | `src/data/portfolio.ts`, `src/lib/shortcuts.ts`, `src/lib/palette-items.ts` | 8 sections, Contact `08` | `music` section: nav `music` after `activity`, `08 · $ spotify --me` / Music Taste, Contact `09`, `g m`, Navigate sub "Recent plays, top tracks and artists" | new section | Yes — new nav entry and palette item | side nav shows `08 music` / `09 contact`; palette "music" → Music Taste with `g m` hint; `g m` lands at 80 px when nothing above is still loading |
| 7 | component | `src/components/terminal/SpotifyCard.tsx` → `src/components/music/SpotifyCard.tsx` | `items` prop, up to 20 rows, `my-2` | `state` prop (loading / offline / ready), 5 rows + "Show all 20" / "Show fewer" (`aria-expanded`, 44 px), heading id for `aria-labelledby`, footer pinned to the bottom | section layout | Yes | expand → 20 rows, focus stays on the button |
| 8 | component | new `src/components/sections/MusicTaste.tsx`, `src/App.tsx` | — | range switch (`aria-pressed`, 44 px) + Recently played / Top tracks / Top artists cards, each fetched on its own when the section is near, keyed by URL; privacy line | owner's design | Yes — new section between Activity and Contact | 1440: 3 columns; 768: 2 + 1; 375 dark: stacked, switch full width, no sideways scroll; "6 months" refetches only the two top lists (`medium_term`); forced 503 on top → offline line in those two cards, Recently played fine |

Callers updated: `App.tsx` (mounts the section); the card's old `items` prop had no other caller. Follow-ups: jumps
to Music Taste and Contact land low while Live activity is still loading (it grows ~985 px after the jump);
this predates spec 004 (Contact did it before) — reserve Activity's height or re-aim the scroll after load.
Not checked: real screen reader; Safari/Firefox; light theme at phone width (desktop light checked).
`/code-audit`: clean (31 files).

## 2026-12-08 · Jumps stay on target while sections above finish loading

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | function | `src/lib/scroll.ts` (`scrollToTarget`, new `scrollToElement`, `followTarget`) | one Lenis `scrollTo` to the target's position at the moment of the jump | same scroll, then for up to 6 s a `ResizeObserver` on `<body>` re-aims (0.6 s) whenever the target's page position or the page height changes; `lenis.resize()` before each scroll so a stale height can't clamp it; any wheel / touch / pointer / key from the visitor stops it | Live activity loads its cards once passed and grows ~985 px, so jumps to Music Taste and Contact landed far too low (pre-existing for Contact) | Yes — jumps land on the target; the visitor's own scrolling still wins | fresh page, pane visible: `g m` → Music Taste top 1065 px before, **81 px** after (target 80); Contact (last section) 742 px before → page scrolled to its maximum (434 px is the highest it can sit); `g m` then wheel up after 1.3 s → page stays where scrolled, no snap back |

Callers updated: none (`scrollToTarget` / `scrollToTargetAfterDialog` signatures unchanged; side nav, header drawer,
palette, `g x` shortcuts and `JumpLink` all get the fix). Follow-ups: none. Not checked: the reduced-motion path
(native `scrollIntoView`, same follow logic) and Safari/Firefox. `/code-audit`: clean.

## 2026-12-09 · Spotify link text back to uppercase

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | data | `src/data/music.ts` (`musicCopy.listen`) | "Listen on Spotify" (owner's edit, 2026-12-08) | "LISTEN ON SPOTIFY", with a comment saying to keep it uppercase | spec 004 / Spotify display rules; owner chose to restore it | Yes — the link at the end of each card reads LISTEN ON SPOTIFY | lint · typecheck · build; `dist` bundle contains the uppercase text; not checked in the browser (text-only change) |

Callers updated: none (`SpotifyCard` reads `musicCopy.listen`). Follow-ups: the 15-item cap vs. the spec's 20. `/code-audit`: clean.

## 2026-12-09 · Spec 004: lists hold 15 items

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | spec | `docs/specs/004-spotify-terminal-commands.md` | `limit=20`, "≤ 20", "Show all 20" | `limit=15`, "≤ 15", "Show all 15"; card acceptance item ticked; Changelog entry | owner set `MAX_ITEMS = 15` in `api/_lib/spotify.ts` and chose to keep it | No (the code already did this) | endpoints returned 15 items on `npm run dev` and `cf:dev` (ticket 004-8); spec read through |

Callers updated: none. Follow-ups: none (`SpotifyCard`'s own 20-row ceiling stays as a safety cap above the server's 15).
`/code-audit`: not needed (docs only).
