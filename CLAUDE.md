# Portfolio — working notes for Claude

Personal portfolio of Aelfric Ezekiel "Fric" Amor, deployed on Vercel and on Cloudflare Workers (spec 002).
Vite 7 · React 19 · TypeScript (strict) · Tailwind CSS 4 · cmdk command palette · Lenis smooth scroll.
Server code: Vercel Node functions in `api/` (run locally by a Vite plugin in `vite.config.ts`); the Cloudflare
Worker `worker/index.ts` calls the same `GET()` handlers, so change logic in `api/` only.

## Commands

- `npm run dev` — site plus `/api` functions on http://localhost:5173
- `npm run lint` · `npm run typecheck` · `npm run build`
- `npm run cf:dev` — build, then run the Cloudflare Worker copy on http://localhost:8787 · `npm run cf:types` after editing `wrangler.jsonc`
- `npm run strava:import -- <unzipped export folder>` — writes `public/data/runs.json`

## Where things live

- Content and types: `src/data/portfolio.ts`; live-feed settings: `src/data/live.ts`
- Sections: `src/components/sections/`; hero: `Hero.tsx`, `HeroPortrait.tsx`, `HeroTerminal.tsx`
- Motion: `src/lib/motion.ts` (Lenis + reveal on scroll via `data-reveal`), styles in `src/index.css`
- Design tokens: CSS variables at the top of `src/index.css` (light and `.dark`)

## Spec, safety and standards

### Spec — decide before building

- Any change bigger than a small fix starts with **`/to-spec`** → `docs/specs/NNN-slug.md`, then
  **`/tickets NNN`** → `docs/tickets/`. Build one ticket at a time and keep its status current.
- Changing something that already exists (a spec, feature, function, component, responsive layout or
  tests) goes through **`/refactor`**, which ends with a before/after table appended to
  `docs/refactors/README.md`.
- A spec names the files, the exact copy, the phone and desktop layout, light and dark, the empty/error
  states, and testable acceptance criteria.

### Safety — what must never ship

- **No secrets in the repo or the browser.** Tokens (e.g. `GITHUB_TOKEN`) live only in `.env.local`
  (git-ignored) and in Vercel → Settings → Environment Variables. Read them only in `api/` via
  `process.env`. On Cloudflare they are Worker **Secrets** (`wrangler secret put`), never `vars` in `wrangler.jsonc`. Never give a secret a `VITE_` prefix: Vite puts every `VITE_` variable in the public bundle.
  Never return a token or an upstream error body from an `api/` function.
- **Never paste a token into chat or code.** If one leaks, revoke it at the provider first, then remove it.
- **Private data stays out**: no phone number, no references, no raw Strava export or GPS points
  (`strava-export/`, `export_*.zip` are ignored; `runs.json` holds route shapes only), no data or repo link
  from the Prime Energy internship system.
- **Run `/code-audit` before every commit or deploy**; a "Block" finding stops the commit.
- **Git**: never `git add`, commit or push unless the user says so in the conversation. Small, logical
  commits on a feature branch; no force-push to `main`.

### Standards — how the code should be

- TypeScript strict, no `any`; content and types in `src/data/`, not hard-coded in components.
- Accessibility: semantic HTML, labelled controls, visible focus, keyboard paths for everything (palette,
  drawer, nav), touch targets ≥ 44px, colour contrast checked in both themes.
- Motion: every animation respects `prefers-reduced-motion`; new sections use `data-reveal`.
- Performance: images as WebP with `width`/`height` (and `srcSet` for large ones), lazy below the fold; no
  new dependency without a clear need.
- External links: `target="_blank" rel="noopener noreferrer"` plus screen-reader text "(opens in a new tab)".
- Done means: lint, typecheck and build pass; checked in the browser at phone and desktop width, light and
  dark; `/code-audit` clean; honest note of anything not verified.
