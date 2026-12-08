import { getLenis } from "@/lib/motion";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** How long after a jump the target is kept in place while content above it loads. */
const FOLLOW_MS = 6000;
/** Input that means the visitor is scrolling themselves: stop re-aiming at once. */
const USER_SCROLL_EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

let stopFollowing: (() => void) | null = null;

/** Starts (or restarts) the scroll to `el`: Lenis when it runs, else the browser's own. */
function scrollToElement(el: HTMLElement, duration: number) {
  const lenis = getLenis();
  if (lenis) {
    // Re-measure first: a stale page height would clamp the scroll short of a target near the end.
    lenis.resize();
    // Lenis honours the target's scroll-margin-top, like scrollIntoView does.
    lenis.scrollTo(el, { duration });
  }
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

/**
 * Sections above the target can grow after the jump starts (Live activity loads its cards once it
 * comes near), which left the page short of the target. For a few seconds, re-aim whenever the
 * target's place in the page or the page's height changes (a target near the end can only be reached
 * once the page is tall enough); any wheel, touch, click or key from the visitor ends this.
 */
function followTarget(el: HTMLElement) {
  stopFollowing?.();
  const measure = () => ({
    top: el.getBoundingClientRect().top + window.scrollY,
    height: document.documentElement.scrollHeight,
  });
  let last = measure();

  const onResize = () => {
    const now = measure();
    if (Math.abs(now.top - last.top) < 1 && Math.abs(now.height - last.height) < 1) return;
    last = now;
    scrollToElement(el, 0.6);
  };
  const observer = new ResizeObserver(onResize);
  observer.observe(document.body);
  const timer = window.setTimeout(() => stop(), FOLLOW_MS);
  const stop = () => {
    observer.disconnect();
    window.clearTimeout(timer);
    USER_SCROLL_EVENTS.forEach((type) => window.removeEventListener(type, stop, true));
    if (stopFollowing === stop) stopFollowing = null;
  };
  USER_SCROLL_EVENTS.forEach((type) => window.addEventListener(type, stop, { capture: true, passive: true }));
  stopFollowing = stop;
}

/**
 * Smooth-scrolls to the element with this id and moves keyboard focus to it, then keeps it in place
 * while sections above it finish loading. The target needs tabIndex={-1} to take focus (Section and
 * the cards set it).
 */
export function scrollToTarget(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  scrollToElement(el, 1.1);
  followTarget(el);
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
