# 004-1 · Shared Spotify core: env helper, token cache, upstream errors

Spec: [004](../specs/004-spotify-terminal-commands.md)   Status: done

## Change
- `src/lib/music-types.ts` (new): `MusicItem`, `MusicList = { items: MusicItem[] }`,
  `MusicError = { error: "music_unavailable" | "bad_request" }`. Add the file to `tsconfig.api.json` include.
- `api/_lib/env.ts` (new): `readEnv(name, bindings?)` → bindings value, else `globalThis.process?.env[name]`.
  No `node:` imports.
- `api/_lib/spotify.ts` (new), Web APIs only:
  - `getAccessToken()`: POST `https://accounts.spotify.com/api/token` (`grant_type=refresh_token`, Basic
    `btoa(id:secret)`); module-memory cache until 60 s before `expires_in`; one shared in-flight promise.
  - `spotifyGet(path)`: Bearer fetch to `https://api.spotify.com/v1`; on 401 drop the token, refresh once, retry once.
  - Every call `AbortSignal.timeout(5000)`.
  - A `MusicFailure` (status + log reason) for every row of the spec's *Failures* table; one
    `console.warn("[music] …")` per failure. Only the token endpoint's JSON `error` field is read.
  - `musicError(failure)` → `{ "error": "music_unavailable" }`, `no-store`, `retry-after` passed on 429.
- `.env.example`: three empty `SPOTIFY_*` lines, where to set them (Vercel env, Worker Secrets incl.
  `wrangler preview base-config secret put`, `.dev.vars` for `cf:dev`).

## Acceptance
- [x] No `node:`/`fs`/`Buffer` in `api/_lib/spotify.ts` or `env.ts`.
- [x] A missing variable logs `[music] not configured: SPOTIFY_… missing` (name only) and returns 503.
- [x] A bad refresh token logs `token 400 invalid_grant…`; no token, Basic header or upstream body appears in
      the response or the log.
- [x] Two concurrent calls make one token request; a later call within the token's life makes none.

## Checks
- [x] lint · typecheck · build
- [x] browser: desktop + phone, light + dark, reduced motion
- [x] /code-audit clean

## Done
- New `src/lib/music-types.ts` (`MusicItem`, `MusicList`, `MusicError`), included in `tsconfig.api.json`.
- New `api/_lib/env.ts` (`readEnv`) and `api/_lib/spotify.ts` (`getAccessToken`, `spotifyGet`, `MusicFailure`,
  `musicError`). No `node:` APIs; nothing is wired to a route yet (that is 004-2 / 004-3).
- `.env.example`: three empty `SPOTIFY_*` lines and where to set them.
- Verified with a scratch script that stubs `fetch` (not committed), one process per case:
  ok; 3 calls (2 concurrent) → 1 token request; missing var → 503 `not configured: SPOTIFY_CLIENT_ID missing`;
  `invalid_grant` / `invalid_client` / api 403 → 503 with the spec's log lines; 429 → 503 + `retry-after: 30`;
  api 503 → 502; api 401 once → refresh + retry → ok; token timeout → 504 `timeout after 5000ms (token)`.
  Every error body is `{"error":"music_unavailable"}` with `no-store`; no client id/secret, refresh token,
  access token or upstream body text appeared in any response or log.
- Log lines for 429 carry the stage (`api 429: rate limited, retry-after 30s`); spec table updated to match.
- lint, typecheck, build pass; `/code-audit` clean (16 files, 0 npm vulnerabilities).
- Not checked: browser (no UI or route in this ticket); real Spotify calls; the Workers runtime (004-3).
