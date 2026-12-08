# 004-7 · "Music" group in the command palette

Spec: [004](../specs/004-spotify-terminal-commands.md)   Status: dropped

## Change
- `src/lib/palette-items.ts` (refactor, via `/refactor`): new run type `{ type: "command"; text: string }` and a
  "Music" group: Recently played (`recent`), Top tracks · 4w/6m/all, Top artists · 4w/6m/all, Spotify privacy
  (`privacy`). Labels and subs from `src/data/music.ts`.
- `CommandPalette.tsx`: a `command` item closes the palette, scrolls to the hero and runs the text in the
  hero terminal (through `ui-provider`).

## Acceptance
- [ ] Searching "spotify" or "top" finds the items; choosing one prints its echo + card in the hero.
- [ ] Existing groups and shortcuts unchanged.

## Checks
- [ ] lint · typecheck · build
- [ ] browser: desktop + phone, light + dark, reduced motion
- [ ] /code-audit clean

## Done
Dropped 2026-12-08 (refactor): music moved to its own section; the palette's Navigate item and `g m` reach it,
so no separate "Music" group is needed.
