import { useSyncExternalStore } from "react";

/** Tailwind breakpoints, smallest first, with the column count from that width up. */
type Steps = readonly (readonly [minWidth: number, columns: number])[];

/**
 * How many columns a responsive grid has right now, following the same breakpoints as its classes
 * (e.g. `grid-cols-2 sm:grid-cols-3 md:grid-cols-4` → base 2, [[640, 3], [768, 4]]).
 */
export function useGridColumns(base: number, steps: Steps): number {
  const subscribe = (onChange: () => void) => {
    const lists = steps.map(([w]) => window.matchMedia(`(min-width: ${w}px)`));
    lists.forEach((l) => l.addEventListener("change", onChange));
    return () => lists.forEach((l) => l.removeEventListener("change", onChange));
  };
  const read = () => steps.reduce((cols, [w, c]) => (window.matchMedia(`(min-width: ${w}px)`).matches ? c : cols), base);
  return useSyncExternalStore(subscribe, read, () => base);
}
