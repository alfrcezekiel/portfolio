import Lenis from "lenis";
import "lenis/dist/lenis.css";

let lenis: Lenis | null = null;

/** The running smooth scroller, or null (reduced motion, or not started yet). */
export function getLenis(): Lenis | null {
  return lenis;
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Smooth, eased wheel scrolling (Lenis). Native scrolling is kept for touch and
 * for anyone who asked for reduced motion. While a dialog (palette, drawer)
 * locks the page, Lenis is locked: wheel and touch on the page behind do nothing,
 * while the dialog's own list scrolls natively (see `prevent`).
 */
function startSmoothScroll(): () => void {
  if (reducedMotion()) return () => {};
  lenis = new Lenis({
    autoRaf: true,
    anchors: true,
    lerp: 0.1,
    wheelMultiplier: 1,
    // Leave wheel and touch inside dialogs (palette, mobile drawer) to the browser.
    // While paused Lenis cancels every wheel/touch event it handles, which froze their lists.
    prevent: (node) => node.getAttribute("role") === "dialog" || node.hasAttribute("cmdk-list"),
  });
  document.documentElement.style.scrollBehavior = "auto";

  const sync = () => {
    // lock(), not stop(): stop() puts `overflow: clip` on <html>, and removing it after Radix
    // has released its own scroll lock moved the page up ~40px every time a dialog closed.
    if (document.body.hasAttribute("data-scroll-locked")) lenis?.lock();
    else lenis?.unlock();
  };
  const observer = new MutationObserver(sync);
  observer.observe(document.body, { attributes: true, attributeFilter: ["data-scroll-locked"] });

  return () => {
    observer.disconnect();
    lenis?.destroy();
    lenis = null;
    document.documentElement.style.scrollBehavior = "";
  };
}

const STAGGER_MS = 80;
const MAX_STAGGER_MS = 480;
const SHOW_AT = 0.12;

/**
 * Reveal on scroll, both ways: every element with `data-reveal` ("up", "left",
 * "right", "scale" or "fade") animates in each time it enters the viewport and
 * resets once it has fully left, so it plays again on the way back. Elements
 * entering from below rise into place; scrolling back up, they drop in from
 * above. Elements entering together are staggered in reading order.
 * Content added later (the activity cards, a filter change) is picked up too.
 * Nothing is hidden without JavaScript or with reduced motion.
 */
function startReveal(): () => void {
  const root = document.documentElement;
  if (reducedMotion() || !("IntersectionObserver" in window)) return () => {};
  root.classList.add("reveal-ready");

  const io = new IntersectionObserver(
    (entries) => {
      const entering: { el: HTMLElement; fromTop: boolean }[] = [];
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (!e.isIntersecting) {
          // Fully out of view: reset, so it animates again next time.
          el.removeAttribute("data-revealed");
        } else if (e.intersectionRatio >= SHOW_AT && !el.hasAttribute("data-revealed")) {
          const viewTop = e.rootBounds?.top ?? 0;
          entering.push({ el, fromTop: e.boundingClientRect.top < viewTop });
        }
      }
      entering
        .sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
        .forEach(({ el, fromTop }, i, all) => {
          // Scrolling up, the lowest element is the first one met: stagger from the bottom.
          const order = fromTop ? all.length - 1 - i : i;
          el.style.setProperty("--reveal-delay", `${Math.min(order * STAGGER_MS, MAX_STAGGER_MS)}ms`);
          if (fromTop) el.setAttribute("data-reveal-from", "top");
          else el.removeAttribute("data-reveal-from");
          el.setAttribute("data-revealed", "");
        });
    },
    { rootMargin: "0px 0px -6% 0px", threshold: [0, SHOW_AT] },
  );

  const watch = (scope: ParentNode) => {
    scope.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => io.observe(el));
  };
  watch(document);

  const mo = new MutationObserver((records) => {
    for (const r of records) {
      r.addedNodes.forEach((node) => {
        if (!(node instanceof HTMLElement)) return;
        if (node.matches("[data-reveal]")) io.observe(node);
        watch(node);
      });
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });

  return () => {
    io.disconnect();
    mo.disconnect();
    root.classList.remove("reveal-ready");
  };
}

/** Starts smooth scrolling and reveal-on-scroll. Returns a cleanup. */
export function startMotion(): () => void {
  const stopScroll = startSmoothScroll();
  const stopReveal = startReveal();
  return () => {
    stopReveal();
    stopScroll();
  };
}
