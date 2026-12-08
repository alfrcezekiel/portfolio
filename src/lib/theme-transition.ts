import { flushSync } from "react-dom";

export interface RevealOrigin {
  x: number;
  y: number;
}

const REVEAL_MS = 600;

let current: ViewTransition | null = null;

/**
 * Switches theme with a circular reveal: the page in the new theme grows in a circle from `origin`
 * (viewport pixels; the viewport centre if missing) until it covers the screen. Uses the View
 * Transitions API, which snapshots the whole page, so every component takes part.
 *
 * `apply` must change the theme; it runs inside `flushSync`, so React commits (and the theme
 * provider puts `.dark` on <html>) before the browser takes its "after" snapshot.
 *
 * Falls back to an instant switch with reduced motion or without View Transitions.
 * Resolves once the reveal has finished (at once for the instant switch).
 */
export function switchThemeWithReveal(apply: () => void, origin?: RevealOrigin): Promise<void> {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || typeof document.startViewTransition !== "function") {
    apply();
    return Promise.resolve();
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const x = origin?.x ?? w / 2;
  const y = origin?.y ?? h / 2;
  // Distance to the farthest corner: the circle that just covers the viewport.
  const r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));

  // A second toggle mid-reveal: finish the first at once, then start again.
  current?.skipTransition();
  const transition = document.startViewTransition(() => flushSync(apply));
  current = transition;

  // The circle's centre goes straight into the animation (not through CSS variables, which a
  // browser may not pass down to the view-transition layers, leaving the circle at the centre).
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${Math.ceil(r)}px at ${x}px ${y}px)`] },
        {
          duration: REVEAL_MS,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          fill: "both",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => undefined);
  return transition.finished.then(
    () => undefined,
    () => undefined,
  ).finally(() => {
    if (current === transition) current = null;
  });
}
