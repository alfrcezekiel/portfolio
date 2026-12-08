# Aelfric Ezekiel Amor (Fric) · Portfolio

Single-page portfolio with a command palette (⌘K / Ctrl+K) and a role-typing terminal.
Live at <https://aelfricezekielamor.vercel.app> (Vercel), with a second copy on Cloudflare Workers.

Built with React 19, Vite 7, TypeScript, Tailwind CSS 4 and [cmdk](https://cmdk.paco.me).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run lint
npm run typecheck
npm run build      # outputs dist/
npm run preview    # serves the build
npm run cf:dev     # builds, then runs the Cloudflare Worker copy on http://localhost:8787
```

## Where things are

| Path | What |
| --- | --- |
| `src/data/portfolio.ts` | **All content** (typed). Edit this to change text, projects, skills, links. |
| `src/index.css` | Design tokens (colors, radii, fonts), keyframes, reduced-motion rules |
| `src/components/` | `Header` (phone/tablet top bar + drawer), `Hero`, `HeroTerminal`, `Section`, `SectionHeading`, `Footer` |
| `src/components/nav/` | Desktop `SideNav` and the shared `NavList` |
| `src/components/activity/` | Live activity cards: GitHub, WakaTime, Strava, and the shared `Heatmap` |
| `src/data/live.ts` | Settings for the live activity feeds (no secrets) |
| `api/` | Server functions: `github.ts`, `wakatime.ts`. Vercel runs them directly; `npm run dev` and the Cloudflare Worker call the same `GET()` |
| `worker/index.ts` · `wrangler.jsonc` | Cloudflare Worker: serves `dist/` and routes `/api/*` to the `api/` handlers |
| `scripts/strava-import.ts` | Turns your Strava export into `public/data/runs.json` (`npm run strava:import`) |
| `src/components/sections/` | One file per page section |
| `src/components/stack/` | Tech stack: `Marquee`, `InstallLog`, `StackGrid`, `StackLogo` |
| `src/components/palette/` | `CommandPalette` |
| `src/components/ui/` | Small shared pieces (`TerminalCard`, `ButtonLink`, `Chip`, icons…) |
| `src/hooks/` | `useTypewriter`, `useInView`, `useReducedMotion`, `useActiveSection`, `useApi` |
| `src/lib/palette-items.ts` | Builds the palette groups from the data file |
| `public/resume.pdf` | Résumé served by every "Download résumé" link |

## Keyboard

- `⌘K` / `Ctrl+K`: open or close the command palette
- `g` then `a` `s` `p` `e` `k` `c` `i` `l`: jump to about, stack, projects, experience, skills, certificates, interests, live activity

## Live activity (section 07)

Each card shows a quiet "unavailable" note until its feed is connected.

**GitHub contributions** come from `api/github.ts`. GitHub and WakaTime are cached for 10 minutes at
the edge (Vercel's, or Cloudflare's cache in the Worker), and an open page refetches them every 5 minutes, so new activity shows up within ~15 minutes.

1. Create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) with
   "Public Repositories (read-only)" access and nothing else.
2. Local: copy `.env.example` to `.env.local` and set `GITHUB_TOKEN`. `.env.local` is git-ignored.
3. Production: add `GITHUB_TOKEN` on each platform (see [Deploy](#deploy)), then redeploy.

**WakaTime** uses WakaTime's public share link, so no API key is needed. The card mirrors the GitHub one:
coding time, current and longest streak, and a year heat-map.

1. Sign in at wakatime.com and open [Share › Embeddable Charts](https://wakatime.com/share/embed).
2. Format **JSON**, chart **Coding Activity**, range **Last Year** → "Get Embeddable Code"; copy the
   `https://wakatime.com/share/@<you>/<id>.json` URL.
3. Paste it and your username into `wakatime` in `src/data/live.ts`.
   WakaTime's JSON can't be fetched from a browser on another site, so `api/wakatime.ts` fetches it.
   You can retract a share link in WakaTime at any time.

**Strava** comes from your own Strava export; Strava's API terms only allow showing your data to you,
so the site doesn't use the API. The card shows your totals, **personal records** (fastest 1K, 1 mile, 5K,
10K, half marathon, marathon, and your longest run) and a paged grid of route shapes. Every record
and every route links to its activity on Strava.

1. strava.com → Settings → My Account → **Download your account** → Request download. Strava emails a ZIP.
2. Unzip it somewhere **outside** this repo (it holds raw GPS data; `strava-export/` is git-ignored just in case).
3. Run `npm run strava:import -- /path/to/the/unzipped/folder`.
4. Commit `public/data/runs.json` and deploy. Repeat whenever you want newer runs.

The script keeps runs only (not rides, walks or treadmill runs). Routes lose their first and last
`privacyTrimMeters` (300 m) and are stored as shapes only: no coordinates, names or timestamps,
just each run's Strava activity link.
Records are worked out from each run's GPS timestamps, so they can differ slightly from Strava's own
best efforts. The links open the activity on Strava, which shows whatever Strava shows publicly:
turn on Strava's map privacy (Settings → Privacy Controls → Map Visibility) to hide your start and end there too.

## Music Taste (section 08)

Recently played, top tracks and top artists from Spotify (spec 004), fetched live by `/api/music/recent` and
`/api/music/top?type=tracks|artists&range=short_term|medium_term|long_term`. All Spotify code is in
`api/_lib/spotify.ts`; nothing from Spotify is stored anywhere (the CDN keeps a copy for 60 s / 1 h).

It needs three server-only variables (never `VITE_`): `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`,
`SPOTIFY_REFRESH_TOKEN`. Put them in `.env.local` for `npm run dev` and in `.dev.vars` for `npm run cf:dev`
(once `.dev.vars` exists, wrangler reads only it, so `GITHUB_TOKEN` goes there too).

**Reading the logs** (Vercel → Logs, Cloudflare → Worker → Logs). Each failure writes one `[music]` line; the
browser only ever gets `{"error":"music_unavailable"}`.

| Log line | Meaning | Fix |
|---|---|---|
| `not configured: SPOTIFY_… missing` | variable not set on this platform | add it, redeploy (Vercel) |
| `token 400 invalid_grant: …` | refresh token expired or revoked | re-authorise, replace `SPOTIFY_REFRESH_TOKEN` everywhere |
| `token 40x invalid_client: …` | client id/secret wrong, or the app was deleted | check both values in the Spotify dashboard |
| `api 403: possible Premium lapse …` | the token works but Spotify refuses the data: Development Mode needs the owner's Premium, or the account left the app's user list | renew Premium / re-add the account |
| `api 401 after refresh: …` | a fresh access token was refused too | re-authorise |
| `token\|api 429: rate limited, retry-after Ns` | too many calls | wait; the CDN cache normally prevents this |
| `api 5xx: Spotify server error`, `timeout after 5000ms (…)`, `fetch failed (…)` | Spotify down or slow | nothing; it recovers by itself |

In short: a failure at the **token** step is a credentials problem; a **403 after a working token** is Premium.

## Deploy

The same `main` branch deploys to two places. Each platform builds the repo itself on every push;
there is nothing to run by hand.

### Vercel

1. Vercel → Add New → Project → import this repository. The Vite preset is detected; keep the defaults
   (build `npm run build`, output `dist`). The functions in `api/` are picked up automatically.
2. Project → Settings → Environment Variables: add `GITHUB_TOKEN`, `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`
   and `SPOTIFY_REFRESH_TOKEN` for Production (and Preview if wanted). A changed variable takes effect on the
   next deployment.
3. Push to `main`.

### Cloudflare Workers

`wrangler.jsonc` describes the Worker: its name (`"name": "aelfricezekielamor"`, which must match the Worker's name in the dashboard),
the static files in `dist/`, and `worker/index.ts`, which answers `/api/*` with the same handlers Vercel runs.

1. Cloudflare dashboard → Workers & Pages → Create → **Import a repository** → pick this repository.
2. Build settings: build command `npm run build`, deploy command `npx wrangler deploy`, production
   branch `main`. Leave the root directory empty.
3. Add the token as a **Secret** (never as a plain variable, and never in `wrangler.jsonc`):
   Worker → Settings → Variables and Secrets → Add → type *Secret*, name `GITHUB_TOKEN`; or from a terminal:

   ```bash
   npx wrangler secret put GITHUB_TOKEN
   ```

   Do the same for `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` and `SPOTIFY_REFRESH_TOKEN`.

4. Push to `main`. The site appears at `https://aelfricezekielamor.<your-subdomain>.workers.dev`.
   To rename the Worker, change `"name"` in `wrangler.jsonc` **and** rename it in the dashboard
   (Worker → Settings → General → Name) so the two match; the old `workers.dev` address stops working.
   A Worker can't use `*.pages.dev`; that domain belongs to Cloudflare Pages projects.

**Pull requests** build a *Preview* (Settings → Build → Preview command, default `npx wrangler preview`),
which is why `wrangler.jsonc` has a `"previews": {}` block. Each branch gets its own URL,
`<branch>-aelfricezekielamor.<your-subdomain>.workers.dev`. Previews don't get production secrets, so set
the token once for all new Previews:

```bash
npx wrangler preview base-config secret put GITHUB_TOKEN
```

and the same for the three `SPOTIFY_*` secrets. Without them a Preview still works, but its GitHub card shows
"unavailable" and the Music Taste cards show "music service offline".

After the first deploy, open `/api/github` twice in the browser's network tab: the second answer should
carry `x-edge-cache: HIT` (the music endpoints too: `/api/music/recent` for 60 s, `/api/music/top?…` for 1 h). If it stays `MISS` on `workers.dev`, add a custom domain (Worker → Settings →
Domains & Routes); Cloudflare's cache is only promised on custom domains.

**Locally:** `npm run cf:dev` builds the site and runs the Worker on <http://localhost:8787>, reading
`GITHUB_TOKEN` and the `SPOTIFY_*` variables from `.dev.vars` if it exists, otherwise from `.env.local` (both
are git-ignored).
After editing `wrangler.jsonc`, run `npm run cf:types` to refresh `worker-configuration.d.ts`.

## Placeholders

Search the code for `TODO`. Still waiting on: a CITEDELIA certificate link and a 1200×630 Open Graph image.
