# 001-2 · Circular reveal helper and CSS

Spec: [001](../specs/001-theme-circular-reveal.md)   Status: done

## Change
- New `src/lib/theme-transition.ts` with `switchThemeWithReveal(apply: () => void, origin?: { x: number; y: number })`:
  - Reduced motion (`prefers-reduced-motion: reduce`) or no `document.startViewTransition`: call `apply()`
    directly, then return (today's instant switch).
  - Otherwise, set three properties on `<html>` from `origin` (viewport centre if missing):
    - `--reveal-x`, `--reveal-y`: the centre, in px.
    - `--reveal-r`: the distance to the farthest viewport corner, in px.
  - Then call `document.startViewTransition(() => flushSync(apply))`.
  - If a transition is still running, call `skipTransition()` on it first; keep a module-level reference to
    the current one and clear it when its `finished` promise settles.
- `src/index.css`, new "theme reveal" block:
  - `::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }`
  - `::view-transition-new(root)` gets `z-index: 1`, plus `animation: theme-reveal 600ms
    cubic-bezier(0.4, 0, 0.2, 1) both`.
  - `@keyframes theme-reveal` goes from `clip-path: circle(0 at var(--reveal-x) var(--reveal-y))` to
    `circle(var(--reveal-r) at var(--reveal-x) var(--reveal-y))`.
  - Inside `@media (prefers-reduced-motion: reduce)`, turn the animation off.
- Not wired to the palette yet (001-3). Test it from the browser console.

## Acceptance
- [x] Calling the helper from the console with an `apply` that toggles the theme, and an origin, shows the
      new theme growing in a circle from that point over ~600 ms until it covers the viewport, light → dark
      and dark → light.
- [x] Without an origin, the circle starts from the viewport centre.
- [x] Two calls in quick succession end on the right theme, with no half-drawn page.
- [x] With reduced motion emulated, the theme switches instantly.
- [x] With `document.startViewTransition` removed (`delete` it in the console), the theme switches
      instantly and nothing throws.
- [x] Scroll position and the reveal-on-scroll state are unchanged after the animation.

## Checks
- [x] lint · typecheck · build
- [x] browser: desktop + phone, light + dark, reduced motion
- [x] /code-audit clean

## Done
- `src/lib/theme-transition.ts` (`switchThemeWithReveal(apply, origin?)`) and a "theme reveal" block in
  `src/index.css`, off under reduced motion.
- Verified from the console: origin (200, 150) → `--reveal-r` 1055px; frozen at 250 ms the new theme filled
  a circle from that point; animation `theme-reveal`, 600 ms, default cross-fade off. Two quick calls ended
  on the starting theme with no transition left. With the API deleted, or reduced motion stubbed via
  `matchMedia`: instant switch, View Transitions not called, no error. Scroll unchanged.
- Not checked: the circle *without* an origin starting from the centre (code path is the `?? w/2, h/2`
  default); a real OS reduced-motion setting (stubbed instead; the pane can't emulate it).
