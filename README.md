# Aelfric Ezekiel Amor (Fric) · Portfolio

Single-page portfolio with a command palette (⌘K / Ctrl+K) and a role-typing terminal.
Live at <https://aelfricezekielamor.vercel.app>.

Built with React 19, Vite 7, TypeScript, Tailwind CSS 4 and [cmdk](https://cmdk.paco.me).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run lint
npm run typecheck
npm run build      # outputs dist/
npm run preview    # serves the build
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
| `api/` | Vercel server functions: `github.ts`, `wakatime.ts` (also run by `npm run dev`) |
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
Vercel's edge, and an open page refetches them every 5 minutes, so new activity shows up within ~15 minutes.

1. Create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) with
   "Public Repositories (read-only)" access and nothing else.
2. Local: copy `.env.example` to `.env.local` and set `GITHUB_TOKEN`. `.env.local` is git-ignored.
3. Production: add `GITHUB_TOKEN` in Vercel → Project → Settings → Environment Variables, then redeploy.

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

## Placeholders

Search the code for `TODO`. Still waiting on: a CITEDELIA certificate link and a 1200×630 Open Graph image.
