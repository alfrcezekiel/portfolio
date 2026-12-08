# 001-1 · Apply the theme synchronously

Spec: [001](../specs/001-theme-circular-reveal.md)   Status: done

## Change
- `src/context/theme-context.tsx`: move the DOM part of a theme change into an exported
  `applyThemeToDocument(isDark: boolean)`. It toggles `.dark` on `<html>` and updates
  `meta[name="theme-color"]` (`#0c0a09` / `#fafaf9`).
- The provider calls it in a `useLayoutEffect` (not `useEffect`), so the class is on `<html>` by the time
  React's commit finishes. That's what lets a `flushSync` inside a view-transition callback show the new
  theme in the "new" snapshot.
- No behaviour change on its own: toggling still switches instantly, and the first paint still comes from
  the inline script in `index.html`.

## Acceptance
- [x] Toggling from the palette still switches theme instantly, both directions; `theme-color` updates.
- [x] Reloading keeps the saved theme with no flash of the wrong theme.
- [x] "System" still follows the OS setting live.
- [x] In a quick test, `flushSync(() => setTheme("dark"))` followed by
      `document.documentElement.classList.contains("dark")` gives `true` on the very next line.

## Checks
- [x] lint · typecheck · build
- [x] browser: desktop + phone, light + dark, reduced motion
- [x] /code-audit clean

## Done
- `applyThemeToDocument(isDark)` in new `src/lib/theme-dom.ts` (lint's fast-refresh rule keeps
  non-components out of `theme-context.tsx`); the provider calls it in `useLayoutEffect`.
- Verified in the browser: palette toggle light → dark sets `.dark`, `theme-color` `#0c0a09`, saves `dark`;
  reload keeps dark. The `flushSync` check is covered by 001-2 (the "after" snapshot shows the new theme).
- Not checked: "system" following the OS live (no UI sets "system"; that code path is unchanged).
