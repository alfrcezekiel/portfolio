# 004-10 · Music Taste section

Spec: [004](../specs/004-spotify-terminal-commands.md)   Status: done

## Change
- `src/data/portfolio.ts`: `SectionId` + `"music"`; nav link `music` after `activity`;
  `sectionCommands.music = { index: "08", command: "spotify --me", title: "Music Taste" }`; Contact → `"09"`.
- `src/lib/shortcuts.ts`: `music: "m"`. `src/lib/palette-items.ts`: Navigate sub-line
  "Recent plays, top tracks and artists".
- Move `SpotifyCard` to `src/components/music/`; add 5-row default with "Show all 20" / "Show fewer"
  (`aria-expanded`), and loading / offline lines inside the card.
- New `src/components/sections/MusicTaste.tsx`: range switch (`aria-pressed` buttons in a labelled group),
  three cards (recent, top tracks, top artists) fetched once the section is near, privacy line. Mount in
  `src/App.tsx` between `Activity` and `Contact`.
- `src/data/music.ts`: section copy (switch label, range button labels, show all / fewer).
- Record existing-file changes through `/refactor`.

## Acceptance
- [x] Section 08 appears between Live activity and Contact (09); side nav, palette Navigate and `g m` reach it.
- [x] Three headed cards, 5 rows each, "Show all 20" expands to ≤ 20 and back.
- [x] The switch refetches both top lists with the right `range=`; recent doesn't refetch.
- [x] A failing endpoint shows the offline line in that card only; the rest of the page works.
- [x] Desktop 3 columns, tablet 2, phone 1; no sideways scroll at 375 px; light and dark.

## Checks
- [x] lint · typecheck · build
- [x] browser: desktop + phone, light + dark, reduced motion
- [x] /code-audit clean

## Done
- `music` section (08) with nav, `g m`, palette Navigate item; Contact → 09. Card moved to
  `src/components/music/` with loading / offline states and 5 rows + "Show all 20". New `MusicTaste.tsx`.
- Browser with real Spotify data: 1440 px three columns, 768 px two + one, 375 px dark stacked with a
  full-width switch and no sideways scroll; "6 months" refetches only the two top lists; "Show all 20" →
  20 rows, focus kept; forced 503 on the top lists → offline line in those cards only, rest of page fine.
- lint, typecheck, build pass; `/code-audit` clean (31 files). Refactor rows in `docs/refactors/README.md`.
- Pre-existing, not fixed here: a jump to Music Taste (or Contact) lands low while Live activity is still
  loading above it. Not checked: screen reader, Safari/Firefox, light theme at phone width.
