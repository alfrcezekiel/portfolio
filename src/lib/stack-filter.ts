import type { StackCategory } from "@/data/portfolio";

export type StackFilter = StackCategory | "all";

const EVENT = "portfolio:stack-filter";

/** Lets the command palette set the tech-stack filter tab. */
export function requestStackFilter(filter: StackFilter) {
  window.dispatchEvent(new CustomEvent<StackFilter>(EVENT, { detail: filter }));
}

export function onStackFilterRequest(handler: (filter: StackFilter) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<StackFilter>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
