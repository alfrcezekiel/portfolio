# 004-5 · Spotify card component and logo

Spec: [004](../specs/004-spotify-terminal-commands.md)   Status: done

## Change
- **Logo supplied 2026-12-08:** `src/assets/spotify/Spotify_Primary_Logo_RGB_Green.png` (939×940, the green
  icon only, no wordmark). The spec asks for the full logo (icon + wordmark) when it fits; decide at build time
  whether to use the icon alone or wait for the full-logo file.
- **Originally:** download the official full logo (icon + wordmark, green RGB, SVG) from Spotify's design
  guidelines and save it as `src/assets/spotify/Spotify_Full_Logo_RGB_Green.svg`. The ticket waits for it.
- `src/components/terminal/SpotifyCard.tsx` (new): props `{ title: string; list: MusicItem[]; ranked: boolean }`.
  Layout, colours (`#000000`, `#FFFFFF`, `#B3B3B3`, `#282828`, hover `#1ED760`), sans-serif stack, 24px-high
  logo, `<ol>` rows as single external links (≥ 48px), art 40/48px `rounded-[4px]` `object-contain`
  `loading="lazy"` with `width`/`height`, one-line ellipsis with full text in `title`, `<time dateTime>`
  relative time for recent (via `src/lib/time.ts` if it fits), empty state, `LISTEN ON SPOTIFY` footer link.
  Every link: `target="_blank" rel="noopener noreferrer"` + "(opens in a new tab)".

## Acceptance
- [x] Logo is the downloaded file, unscaled ratio, not recoloured, on pure black.
- [x] Art has no crop/filter/overlay/animation; rows without art show none.
- [x] Long titles truncate and show in full on hover; 20 items max.
- [x] Contrast AA; focus visible on each row and the footer link.

## Checks
- [x] lint · typecheck · build
- [x] browser: desktop (844 px) + phone (375 px), dark; light not needed (terminal is dark in both themes); no motion added
- [x] /code-audit clean

## Done
- Logo: owner's full logo (icon + wordmark + ®) saved as `src/assets/spotify/Spotify_Full_Logo_RGB_Green.webp`
  (2000×548, transparent). The icon-only PNG copy was removed (unused). File provenance is the owner's; I didn't
  download it.
- New `src/components/terminal/SpotifyCard.tsx` (`title`, `items`, `ranked`, `now?`); new `ago()` in `src/lib/time.ts`
  (`since()` unchanged). All text from `src/data/music.ts`.
- Recent rows show the time on the right ("7 h ago"); top rows show the rank on the left.
- Browser, by mounting the card in the dev page from the console with real data (not wired to the terminal
  until 004-6): bg `rgb(0,0,0)`, Helvetica stack, logo 24 × 87.6 px, art 40 px on phones / 48 px from `sm`,
  4px radius, rows ≥ 48 px (60 measured), LISTEN link 44 px, 20 items max, empty state "Nothing here yet.".
- **Found and fixed:** on a 375 px phone the long titles widened the hero terminal to 652 px (sideways scroll).
  Added `contain: inline-size` on the card: now 288 px, no sideways scroll, 14 titles cut with "…" and their
  full text in `title` (50 `title` attributes).
- lint, typecheck, build pass; `/code-audit` clean (25 files).
- Not checked: keyboard focus ring by eye (classes in place, checked in 004-6 when it's reachable from the
  terminal); screen-reader output. Spotify's 64 px art is a little soft at 48 px on 2× screens (only one size is
  sent; fine for now).
