# 002-1 · Wrangler config, types and ignores

Spec: [002](../specs/002-cloudflare-workers-deploy.md)   Status: done

## Change
- `npm i -D wrangler`.
- `wrangler.jsonc` at the root, exactly as in the spec's *Design* (name `portfolio`, `main: worker/index.ts`,
  `nodejs_compat`, assets from `./dist` with binding `ASSETS`, SPA fallback, `run_worker_first: ["/api/*"]`,
  observability on).
- `package.json` scripts: `cf:types` (`wrangler types`), `cf:dev` (`npm run build && wrangler dev`),
  `cf:deploy` (`npm run build && wrangler deploy`).
- Run `npm run cf:types` → commit-ready `worker-configuration.d.ts`.
- `tsconfig.worker.json` (ES2022, Bundler resolution, `types` from `worker-configuration.d.ts`, strict,
  noEmit) including `worker/` only; add it to the `references` in `tsconfig.json` so `npm run typecheck` covers it.
- `.gitignore`: add `.wrangler/` and `.dev.vars*` (with a comment: local Worker secrets).
- A placeholder `worker/index.ts` that just returns `env.ASSETS.fetch(request)`, so the config is valid.

This is the risky ticket: it proves the Worker's TypeScript setup can import the `api/` handlers
(`.js` extensions, `process.env`) without breaking `tsconfig.api.json`.

## Acceptance
- [x] `npx wrangler deploy --dry-run` succeeds and bundles `worker/index.ts`.
- [x] `npm run typecheck` checks `worker/` and still passes for `src/` and `api/`.
- [x] `git status` does not show `.wrangler/` or `.dev.vars`.
- [x] `npm run dev` and Vercel files untouched.

## Checks
- [x] lint · typecheck · build
- [x] browser: not applicable (no UI change)
- [x] /code-audit clean

## Done
- Added `wrangler` 4.171.1 (dev), `wrangler.jsonc`, placeholder `worker/index.ts`, `tsconfig.worker.json`
  (referenced from `tsconfig.json`), generated `worker-configuration.d.ts`, scripts `cf:types`/`cf:dev`/`cf:deploy`.
- `.gitignore`: `.wrangler/`, `.dev.vars*`. `eslint.config.js`: ignores `.wrangler` and the generated types.
- Verified: `wrangler deploy --dry-run` bundles the Worker with the `ASSETS` binding and 35 asset files;
  a temporary probe importing `GET` from `api/github.js` and `api/wakatime.js` type-checked under
  `tsconfig.worker.json` (probe removed); lint, typecheck, build pass; `git check-ignore` confirms both ignores.
- `/code-audit`: clean (14 files, `npm audit --omit=dev` 0 vulnerabilities).
- Note: `wrangler types` reads the key *names* in `.env.local`, so `GITHUB_TOKEN: string` appears in the
  generated types (name only, no value — checked).
- Not verified: an actual deploy to Cloudflare (needs the owner's account; ticket 002-3).
