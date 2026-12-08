# 004-6 · Hero prompt bar runs commands

Spec: [004](../specs/004-spotify-terminal-commands.md)   Status: done

## Change
- `src/components/terminal/TerminalOutput.tsx` (new): `role="log" aria-live="polite"`; each entry = `Prompt`
  echo + loading line → card / text / offline line. Fetches `/api/music/…` (no browser cache beyond the
  response's own headers); a failed fetch or non-200 prints the offline line.
- `src/components/HeroTerminal.tsx` (refactor, via `/refactor`): the bar becomes a `<form>` + `<input>`
  (`aria-label="Terminal command"`, `autocomplete="off"`, `spellcheck={false}`, `enterKeyHint="go"`,
  placeholders per spec); `⌘K` hint still opens the palette; Escape clears; last 3 commands kept; `clear`
  empties; unknown text prints `command not found: …` and opens the palette prefilled.
- If the palette can't be opened prefilled today, add that to `useUi().openPalette` in this ticket.

## Acceptance
- [x] `help`, `privacy`, `clear` work with no network request.
- [x] `recent` / `top-tracks --range 6m` show the loading line, then the card.
- [x] With the API failing: `music service offline — try again later`; Activity and the rest of the page still work.
- [x] Phone width: input reachable, output full width; the hidden `sm:` lines stay hidden.
- [x] Keyboard only: focus the bar, run a command, Tab through the card links.

## Checks
- [x] lint · typecheck · build
- [x] browser: desktop + phone 375, dark (terminal is dark in both themes); no animation added
- [x] /code-audit clean

## Done
- New `src/components/terminal/TerminalOutput.tsx` (echo + help / privacy / usage / not-found / music result;
  one fetch per entry, aborted on unmount; non-200 or bad JSON → offline line).
- `HeroTerminal.tsx`: input form, last 3 entries, Escape clears, `clear`, unknown → palette prefilled, phone
  placeholder via `useGridColumns`, sr-only `role="status"` announcements (spec updated: replaces `role="log"`).
- `openPalette(trigger?, query?)` + `CommandPalette` `initialSearch` (refactor rows in `docs/refactors/README.md`).
- `ParsedCommand`: one variant per simple command so TypeScript can narrow it.
- Browser (dev, real Spotify data): every acceptance item above, including keyboard-only (Shift+Tab reaches
  LISTEN ON SPOTIFY then row 20 with a green ring, 60 px rows) and a forced 503 (offline line, rest of page OK).
- lint, typecheck, build pass (JS +8 kB raw / +2.8 kB gzip; the 51 kB logo loads only when a card shows);
  `/code-audit` clean (30 files); no Spotify secrets or token URLs in `dist/`.
- Not checked: real screen reader, Safari/Firefox, iOS keyboard behaviour.
- 2026-12-08: superseded; the hero bar is reverted by 004-9 and music moves to the section in 004-10.
