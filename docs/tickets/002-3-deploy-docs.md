# 002-3 · Deploy docs and Cloudflare dashboard setup

Spec: [002](../specs/002-cloudflare-workers-deploy.md)   Status: done

## Change
- `README.md`: a "Deploy" section covering both platforms:
  - Vercel: unchanged (Git push to `main`; `GITHUB_TOKEN` in Project → Settings → Environment Variables).
  - Cloudflare: Workers & Pages → Create → Import a repository → this repo; Build command `npm run build`;
    Deploy command `npx wrangler deploy`; production branch `main`; then `npx wrangler secret put GITHUB_TOKEN`
    (or Settings → Variables and Secrets, type *Secret*). Worker name comes from `"name"` in `wrangler.jsonc`.
  - Local: `npm run cf:dev` with a git-ignored `.dev.vars` (`GITHUB_TOKEN=...`).
- `.env.example`: one comment line that the same variable goes in Cloudflare as a Worker secret, and in
  `.dev.vars` for `npm run cf:dev`.
- `CLAUDE.md` → Commands: add `npm run cf:dev` / `npm run cf:deploy`; first line: "deployed on Vercel and
  Cloudflare Workers".
- Owner action (not code): connect the repo in the Cloudflare dashboard and set the secret. Claude does not
  do this.

## Acceptance
- [x] Someone new can set up both deployments from `README.md` alone.
- [x] No token value appears in any doc.
- [ ] After the owner connects the repo, a push to `main` deploys on both platforms (verified by the owner).

## Checks
- [x] lint · typecheck · build
- [x] browser: not applicable (docs only)
- [x] /code-audit clean

## Done
- `README.md`: new "Deploy" section (Vercel; Cloudflare Workers import, build/deploy commands, `GITHUB_TOKEN` as a
  Secret, Worker name from `wrangler.jsonc`, how to check `x-edge-cache`, local `cf:dev`/`cf:types`); `cf:dev` in
  "Run it"; `worker/` row in "Where things are"; live-activity cache and token steps point to both platforms.
- `.env.example`: comment covers `cf:dev` and the Cloudflare secret (value still empty).
- `CLAUDE.md`: both platforms in the intro, shared-handler rule, `cf:dev`/`cf:types` commands, Cloudflare secrets rule.
- lint, typecheck, build pass; `/code-audit` clean (18 files; the only `GITHUB_TOKEN=` match is the `...` placeholder
  in this ticket).
- Left for the owner: connect the repo in Cloudflare, add the `GITHUB_TOKEN` secret, push, and check both deploys.
  Spec 002 stays *approved* until that first Cloudflare deploy is confirmed.
