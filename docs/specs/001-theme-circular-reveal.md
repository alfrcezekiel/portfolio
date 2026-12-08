# 001 · Circular reveal when switching theme

Status: done
Date: 2026-12-07

## Problem
Switching between light and dark from the command palette swaps every colour at once, in a single frame.
It feels abrupt next to the rest of the site's motion. A visitor should see the new theme spread across the
whole page as a circle growing from the point where they chose it.

## Scope
- In: the "Toggle theme" action in the command palette (`toggle-theme` in `src/lib/palette-items.ts`, run
  by `onAction` in `src/context/ui-provider.tsx`). The whole page takes part: side nav, mobile header, every
  section, the footer.
- In: both directions (light → dark and dark → light), desktop and phone.
- Out: changing to or from the "system" theme, and the OS switching dark mode on its own. These stay
  instant: nobody clicked, so there is no point to grow from.
- Out: a new theme button outside the palette. If one is added later, it calls the same function and gets
  the same animation.

## Design

**What the visitor sees**
1. They open the palette (`Ctrl/⌘ K`, the search button, or the hero terminal prompt) and choose
   "Toggle theme", by click, tap or Enter.
2. The palette stays open. The new theme appears inside a circle centred on the exact point they clicked
   or tapped on the row (the palette itself changes inside the circle too), and the circle grows until it
   covers the whole viewport. The old theme stays visible outside the circle until then.
3. When the reveal ends, the palette closes and focus goes back to what opened it.
4. Duration 600 ms, easing `cubic-bezier(0.4, 0, 0.2, 1)`. The circle's final radius is the distance from
   its centre to the farthest viewport corner, so it always covers the screen exactly.
- Phone (palette is full screen): the centre is the tap point.
- Keyboard (Enter): the centre is the mouse cursor if there is one; with no pointer at all, the highlighted
  row's icon.
- If the row's position can't be read, the circle starts from the viewport centre.

**How it works**
- Use the View Transitions API: `document.startViewTransition(() => applyTheme(next))`. The browser
  snapshots the old page, applies the change, then animates `::view-transition-new(root)` with
  `clip-path: circle(0 at X Y)` → `circle(R at X Y)`. The old snapshot stays still underneath.
- New function `switchThemeWithReveal(apply, origin)` in `src/lib/theme-transition.ts`. It takes a function
  that applies the theme and `{ x, y }` in viewport pixels. After `transition.ready` it animates
  `::view-transition-new(root)` with `element.animate()` and the circle's values written in directly (no CSS
  variables, which a browser may not pass down to the view-transition layers). It returns a promise that
  settles when the reveal ends.
- The theme change must be applied **synchronously inside the transition callback**:
  - Today `.dark` is set in a `useEffect` in `src/context/theme-context.tsx`, which runs too late for the
    snapshot.
  - Move it to a function that sets the class and `theme-color` straight away, and call it from both the
    provider and the callback.
  - Use `flushSync` for the React state so palette labels ("Switch to light") match the new theme.
- The palette stays in the reveal:
  - `CommandPalette` records where the last pointer press inside it ended (`onPointerUp`). `select` uses
    that point if it is on the chosen row; otherwise (keyboard) the row's icon.
  - `select` runs `toggle-theme` at once and closes the palette when the returned promise settles.
- CSS in `src/index.css`:
  - Turn off the default cross-fade for `::view-transition-old(root)` and `::view-transition-new(root)`
    with `animation: none; mix-blend-mode: normal;`.
  - Give the new snapshot `z-index` above the old one. (The circle itself is animated from JS.)
- If a reveal is still running and the visitor toggles again, call `skipTransition()` on the running one,
  then start the new one.
- Smooth scroll (Lenis), the scroll position and the reveal-on-scroll state are not affected: the page under
  the snapshot is the same page, only recoloured.

**States**
- Supported browser (Chromium 111+, Safari 18+, Firefox 144+): circular reveal.
- No View Transitions API: the theme switches instantly, as today. No error, no polyfill.
- Reduced motion (see below): instant switch.

## Data and security
- No new data. The theme stays in `localStorage` under `portfolio-theme`, unchanged.
- Secrets: none.
- Private data check: nothing new is stored or sent.

## Accessibility and motion
- `prefers-reduced-motion: reduce` → no transition at all; the theme switches instantly.
- Focus goes back to the element that opened the palette, as today. The animation must not move or steal
  focus. During the 600 ms the page underneath is not interactive (the browser's normal View Transition
  behaviour); keep the duration at or under 600 ms so this is not noticeable.
- Screen readers: no new announcement. The palette row's label already changes ("Switch to dark" /
  "Switch to light").
- Contrast in both themes is unchanged: this only animates the switch between two existing themes.

## Acceptance criteria
- [x] Choosing "Toggle theme" in the palette with the mouse shows the new theme growing in a circle from
      the chosen row until it covers the page, in about 600 ms, light → dark and dark → light.
- [x] The same with Enter on the keyboard, and with a tap at phone width (375 px).
- [x] The palette stays open during the reveal, the circle starts at the pressed point inside it, and the
      palette closes when the reveal ends.
- [x] Every part of the page changes theme, including the side nav, mobile header, hero photo stage,
      activity heat-maps and footer, and the browser's `theme-color` updates.
- [x] With reduced motion turned on, or in a browser without View Transitions, the theme switches
      instantly and nothing breaks.
- [x] Toggling twice quickly ends on the right theme with no stuck or half-drawn page.
- [x] Focus returns to the element that opened the palette; scroll position is unchanged.
- [x] `npm run lint`, `npm run typecheck` and `npm run build` pass
- [x] `/code-audit` is clean

## Decisions
- **View Transitions API, not a cloned overlay.** It animates a real snapshot of the whole page, so "all
  components" are covered without touching each one, and with no added dependency. The fallback is today's
  instant switch, so older browsers lose nothing.
- **Grow from the exact point pressed, with the palette still open.** The circle visibly starts at the
  button the visitor pressed, which is what makes the effect read as caused by them. Keyboard users get the
  same from the highlighted row's icon. (Changed 2026-12-07: first built with the palette closing before
  the reveal; the owner saw the circle appear to start in the middle of an empty page.)
- **The new theme grows over the old one in both directions.** One rule is simpler and reads the same either
  way; a shrinking circle for dark → light was considered and dropped.
- **600 ms.** Long enough to see the circle, short enough that the page doesn't feel blocked.
- **System-theme changes stay instant.** No click, so no origin, and an OS switch shouldn't animate the page.

## Open questions
- None.

## Changelog
- 2026-12-07: built in tickets 001-1 to 001-3. Also fixed a page jump on every palette close (Lenis
  `stop()` → `lock()`), needed for "scroll position is unchanged".
- 2026-12-07: owner feedback, the circle seemed to start at the centre instead of in the palette. Now the
  palette stays open during the reveal, the circle starts at the exact click/tap point (keyboard: row icon),
  and the palette closes when the reveal ends. The circle is animated from JS with explicit values instead
  of CSS variables.
- 2026-12-08: owner feedback, on Brave the reveal seemed to start at the bottom-left instead of at the
  cursor. In Brave 158 the circle measured at the press point (and at the row icon for Enter), so the
  start point is now the last known mouse cursor position (tracked page-wide in `src/lib/pointer.ts`),
  for both click and Enter; a tap uses the tap point; the row icon only when there is no pointer at all.
- 2026-12-08: owner decision, superseding the start-point and palette rules above. The reveal always
  starts at the **bottom-left corner of the viewport** (`{ x: 0, y: innerHeight }`, radius to the
  top-right corner), and the palette **stays open** after "Toggle theme" with focus back in the search
  box, so the theme can be toggled again at once (Esc or the close button closes it). `src/lib/pointer.ts`
  removed.
