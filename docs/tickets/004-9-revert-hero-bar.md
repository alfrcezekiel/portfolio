# 004-9 · Hero bar opens the palette again; remove typed commands

Spec: [004](../specs/004-spotify-terminal-commands.md)   Status: done

## Change
- `src/components/HeroTerminal.tsx`: back to the pre-004 version (the bar is one button, "Type a command…" /
  "Tap to search…", that opens the palette).
- `src/context/ui.ts`, `src/context/ui-provider.tsx`, `src/components/palette/CommandPalette.tsx`: drop the
  `query` / `initialSearch` prefill added in 004-6 (no other user).
- Delete `src/components/terminal/TerminalOutput.tsx` and `src/lib/terminal-commands.ts`.
- `src/data/music.ts`: remove help lines, usage / not-found messages, input label and placeholders.
- Record every change through `/refactor`.

## Acceptance
- [x] Clicking or tapping the hero bar opens the palette; `⌘K`/`Ctrl K` unchanged; focus returns to the bar.
- [x] `git diff` shows no change left in `HeroTerminal.tsx`, `ui.ts`, `ui-provider.tsx`, `CommandPalette.tsx`.
- [x] No import of the deleted files remains.

## Checks
- [x] lint · typecheck · build
- [x] browser: desktop + phone, light + dark, reduced motion
- [x] /code-audit clean

## Done
- Restored `HeroTerminal.tsx`, `ui.ts`, `ui-provider.tsx`, `CommandPalette.tsx` to their committed versions
  (only my 004-6 edits were in them; `git diff` now empty). Deleted `TerminalOutput.tsx` and
  `terminal-commands.ts`; removed the command copy from `src/data/music.ts`.
- Browser: clicking "Type a command…" opens the palette with an empty search; Ctrl K unchanged.
- lint, typecheck, build pass; `/code-audit` clean (31 files). Refactor rows in `docs/refactors/README.md`.
