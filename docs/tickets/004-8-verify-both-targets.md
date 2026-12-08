# 004-8 · End-to-end check on both targets and deploy notes

Spec: [004](../specs/004-spotify-terminal-commands.md)   Status: done

## Change
- `README.md` deploy section: the three `SPOTIFY_*` variables (Vercel env vars; Worker Secrets incl. previews;
  `.env.local` / `.dev.vars` locally), the `[music]` log lines and what each one means.
- Run every spec acceptance criterion under `npm run dev` and `npm run cf:dev`, including a deliberately bad
  `SPOTIFY_REFRESH_TOKEN`. Tick them in the spec and set it to `done`.

## Acceptance
- [x] All spec 004 acceptance criteria ticked, or the unchecked ones named with the reason.
- [x] `grep -r "SPOTIFY_" src dist` and `grep -r VITE_SPOTIFY .` (excluding node_modules) find nothing.
- [x] `.env.local` and `.dev.vars` reported ignored by `git check-ignore`.

## Checks
- [x] lint · typecheck · build
- [x] browser: desktop on both targets (dev 5174, Worker 8787); phone/dark from 004-10
- [x] /code-audit clean

## Done
- README: new "Music Taste (section 08)" part (variables, a table of every `[music]` log line and its fix,
  "token step = credentials, 403 after a working token = Premium"); Deploy steps now list the three
  `SPOTIFY_*` variables for Vercel, Worker Secrets and Preview secrets; local `.dev.vars` note.
- `npm run dev`: hero bar opens the palette; `g m` lands at 80 px; 08 / 09 labels; three headed cards,
  5 rows, "Show all 15", every row an external Spotify link; endpoints 200 with 60 s / 1 h headers;
  `albums` → 400 `bad_request`.
- Bad refresh token (real Spotify, fake token, `.env.local` untouched): both endpoints 503
  `music_unavailable`, `no-store`, `[music] token 400 invalid_grant…` once per call.
- `npm run cf:dev` (8787), real data: same JSON and headers; `recent` MISS → HIT; built site renders the
  section and the hero button. With `--var SPOTIFY_REFRESH_TOKEN:<fake>`: uncached list → 503 `no-store`
  MISS, one `invalid_grant` warning, no secret text in the log; in the page the two top cards show the offline
  line while Recently played (still cached), Activity and Contact work.
- Greps: no `SPOTIFY_` in `src` (after rewording a comment in `src/data/music.ts`) or `dist`; `VITE_SPOTIFY`
  only in docs; no token URL in `dist`; `.env.local` and `.dev.vars` ignored. lint, typecheck, build pass;
  `/code-audit` clean (33 files); `npm audit --omit=dev` 0 vulnerabilities.
- **Not ticked in the spec, with reasons:** (1) link text is now "Listen on Spotify" and lists are capped at
  15, both changed by the owner on 2026-12-08, awaiting the owner's call; (2) `x-vercel-cache: HIT` needs a
  Vercel deployment; (3) light theme at phone width not checked.
- Note: `wrangler dev` keeps its local edge cache under `.wrangler/state` (git-ignored, expires after 60 s /
  1 h); production keeps no Spotify data.
- 2026-12-09: owner chose to restore `LISTEN ON SPOTIFY` (`src/data/music.ts`); the 15-item cap is still open.
- 2026-12-09: light theme at phone width checked (see the spec); spec now uses 15 items. Only `x-vercel-cache: HIT` (needs a deploy) is left open.
