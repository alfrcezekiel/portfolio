import { useEffect, useState } from "react";

/** The reading line: a section is current once its top has passed 30% down the viewport. */
const LINE = 0.3;

/**
 * The id of the section being read, for highlighting the matching navigation
 * link. Worked out on every scroll frame from where each section sits, so it
 * follows instantly in both directions (and during smooth scrolls).
 */
export function useActiveSection(ids: readonly string[]): string {
  const [active, setActive] = useState(ids[0] ?? "");

  useEffect(() => {
    const elements = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (elements.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      // At the very bottom the last section wins, even if it is too short to reach the line.
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
        setActive(elements[elements.length - 1].id);
        return;
      }
      const line = window.innerHeight * LINE;
      let current = elements[0].id;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
        else break;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ids]);

  return active;
}
