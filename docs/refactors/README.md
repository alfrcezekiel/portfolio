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
