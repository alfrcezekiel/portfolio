import { getLenis } from "@/lib/motion";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Smooth-scrolls to the element with this id and moves keyboard focus to it.
 * The target needs tabIndex={-1} to take focus (Section and the cards set it).
 */
export function scrollToTarget(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = getLenis();
  // Lenis honours the target's scroll-margin-top, like scrollIntoView does.
  if (lenis) lenis.scrollTo(el, { duration: 1.1 });
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  el.focus({ preventScroll: true });
  if (window.location.hash !== `#${id}`) {
    window.history.replaceState(null, "", `#${id}`);
  }
}

/**
 * Like scrollToTarget, for use right after a dialog closes. Radix dialogs lock
 * body scroll (data-scroll-locked); releasing that lock in the middle of a
 * smooth scroll cancels it, so wait until it is gone (at most ~0.5s).
 */
export function scrollToTargetAfterDialog(id: string) {
  const started = performance.now();
  const go = () => {
    if (document.body.hasAttribute("data-scroll-locked") && performance.now() - started < 500) {
      requestAnimationFrame(go);
      return;
    }
    scrollToTarget(id);
  };
  requestAnimationFrame(go);
}
