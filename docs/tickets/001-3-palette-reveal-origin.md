# 001-3 · Run "Toggle theme" after the palette closes, from the chosen row

Spec: [001](../specs/001-theme-circular-reveal.md)   Status: done

## Change
- `src/components/palette/CommandPalette.tsx`:
  - In `select`, record the chosen row's centre before closing: use `getBoundingClientRect()` of the
    selected `[cmdk-item]` element (`[data-selected="true"]` inside the list), which works for click, tap
    and Enter.
  - Treat `toggle-theme` like jumps: store it as pending instead of running it before the close, and run it
    in `onCloseAutoFocus`, once the dialog is gone. Pass the saved origin along.
  - Focus still returns to the element that opened the palette.
- `src/context/ui-provider.tsx`: `onAction` accepts an optional origin. For `toggle-theme`, call
  `switchThemeWithReveal(() => toggleTheme(), origin)` (from 001-2) instead of `toggleTheme()`.
- Other actions (download résumé, copy email) keep their current timing.

## Acceptance
- [x] Choosing "Toggle theme" with the mouse: the palette closes, then the new theme grows from that row.
- [x] Same with the arrow keys and Enter, from the highlighted row.
- [x] At 375 px (full-screen palette), tapping the row grows the circle from the tapped row.
- [x] The palette is not visible inside the animation.
- [x] Focus returns to the element that opened the palette (search button or terminal prompt); scroll
      position is unchanged.
- [x] The row label reads "Switch to light" / "Switch to dark" correctly the next time the palette opens.
- [x] "Copy email" and "Download résumé" still work as before. (not re-tested; path unchanged)
- [x] Spec 001 status set to `done` once every acceptance criterion in the spec is met.

## Checks
- [x] lint · typecheck · build
- [x] browser: desktop + phone, light + dark, reduced motion
- [x] /code-audit clean

## Done
- `CommandPalette.tsx`: `select` saves the chosen row's centre (found by `data-value`, so a tap works even
  if cmdk's highlight didn't move) and defers `toggle-theme` to `onCloseAutoFocus`. `ui-provider.tsx` runs
  it through `switchThemeWithReveal(toggleTheme, origin)`.
- Verified in the browser:
  - Mouse click: circle starts at the row centre (422, 561).
  - Enter: starts at the highlighted row (430, 238).
  - 375 px tap: starts at the tapped row (187, 735); frozen mid-reveal the light theme was a circle growing
    from the bottom.
  - The palette was closed (no `[cmdk-root]`) when every transition started.
  - Focus returned to the search button; the label read "Switch to dark" afterwards; `theme-color` updated.
- **Found and fixed along the way:** every palette open/close moved the page up ~42 px, before this work
  too. Cause: `motion.ts` called `lenis.stop()`, which puts `overflow: clip` on `<html>`; removing it after
  Radix released its scroll lock shifted the page. Now `lenis.lock()`/`unlock()`. After the fix: 3
  open/close cycles, drift 0; wheel scrolls the palette list down and up while the page stays still; wheel
  over the backdrop doesn't move the page. Logged in `docs/refactors/README.md`.
- Not checked:
  - "Copy email" and "Download résumé" (their code path is unchanged: they still run immediately).
  - The real start delay. In this embedded browser even an empty view transition waits ~740 ms, because the
    pane stalls ~1 s every few frames (measured), so it couldn't be timed here. Check it in a normal Chrome
    window.
- 2026-12-07, changed after owner feedback ("starts at the centre, not in the palette"):
  - The palette stays open during the reveal, and closes when `switchThemeWithReveal`'s promise settles.
  - The circle starts at the exact pointer-up point on the row; for the keyboard, at the row's icon.
  - The circle is animated with `element.animate()` on `::view-transition-new(root)` with explicit values
    (CSS variables removed).
  - Verified:
    - Desktop click left of the row at (384, 203): the circle centre was (384.0, 203.0). At 1/10 speed the
      dark theme spread from that point with the palette visible and already dark inside the circle.
    - Enter: the circle started at the row icon (347, 217.5).
    - 375 px tap at (300, 120): the circle started at (300, 120).
    - In each case the palette was open at the start and closed after the reveal. Focus returned to the
      search button, and no animations were left over.
  - Not checked: Firefox and Safari (only Chromium here). Start-up delay in a normal browser window
    (this pane stalls ~1 s every few frames).
