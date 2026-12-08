# 004-4 · Command parser and music copy

Spec: [004](../specs/004-spotify-terminal-commands.md)   Status: done

## Change
- `src/data/music.ts` (new): range map (`4w→short_term`, `6m→medium_term`, `all→long_term`) and labels
  ("last 4 weeks", "last 6 months", "all time"), the `help` lines, `privacy` text, loading/offline/empty/
  not-found/usage strings, card titles, `profileUrl` (default `https://open.spotify.com`) — exact copy from the spec.
- `src/lib/terminal-commands.ts` (new, pure): `parseCommand(text)` →
  `{ kind: "help" | "privacy" | "clear" | "recent" } | { kind: "top"; type; range } | { kind: "usage"; message } | { kind: "unknown"; text }`.
  Trims, case-sensitive names, `--range` default `4w`, `--range=6m` also accepted.

## Acceptance
- [x] `top-tracks` → short_term; `top-artists --range all` → long_term; `top-tracks --range 1y` →
      `top-tracks: unknown range "1y" (use 4w, 6m or all)`.
- [ ] (checked in 004-5/004-6) No copy is hard-coded in components later (they import from `src/data/music.ts`).

## Checks
- [x] lint · typecheck · build
- [x] browser: n/a (no UI in this ticket)
- [x] /code-audit clean

## Done
- New `src/data/music.ts`: `musicRanges` (4w/6m/all → short/medium/long_term + labels), `defaultMusicRange`,
  `spotifyProfileUrl` (still `https://open.spotify.com`: owner to replace), `helpLines`, `helpShortcutText`,
  `musicCopy` (loading, offline, empty, listen, privacy, not-found, usage messages, card titles, placeholders, input label).
- New `src/lib/terminal-commands.ts`: `parseCommand()` and `musicEndpoint()`.
- Copy added beyond the spec (usage errors the spec didn't list): `--range needs a value`, `unknown option "…"`,
  `takes no options`. Phone placeholder is `Type help…` (the spec's backticks would show literally).
- Parser run against 25 inputs: defaults, both `--range 6m` and `--range=6m`, last `--range` wins, tabs as
  separators, `HELP` is unknown (case-sensitive), `1y`/missing/empty range and stray args give usage lines,
  `__proto__`/`constructor`/`toString` are unknown (lookups use `Object.hasOwn`).
- lint, typecheck, build pass; `/code-audit` clean (23 files).
- Left for 004-5/004-6: confirming components import all copy from `src/data/music.ts`.
- 2026-12-08: the parser and the command copy are removed by 004-9 (music moved to a section).
