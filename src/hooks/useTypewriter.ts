import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface TypewriterOptions {
  /** ms per typed character */
  typeMs?: number;
  /** ms the full word stays on screen */
  holdMs?: number;
  /** ms per deleted character */
  deleteMs?: number;
  /** ms with the line empty before the next word */
  pauseMs?: number;
}

export interface TypewriterState {
  /** The visible, partly typed text. */
  text: string;
  /** Index of the current word. */
  index: number;
  /** True while the whole word is shown (use it for aria-live announcements). */
  complete: boolean;
}

/**
 * Types each word, holds it, deletes it, pauses, then moves on. Loops forever.
 * Call it once and pass the state down so every consumer stays in sync.
 * With reduced motion it shows the first word and never animates.
 */
export function useTypewriter(
  words: readonly string[],
  { typeMs = 70, holdMs = 1600, deleteMs = 35, pauseMs = 350 }: TypewriterOptions = {},
): TypewriterState {
  const reduced = useReducedMotion();
  const [state, setState] = useState({ index: 0, length: 0, deleting: false });

  useEffect(() => {
    if (reduced || words.length === 0) return;
    const word = words[state.index];
    let delay: number;
    let next: typeof state;

    if (!state.deleting) {
      if (state.length < word.length) {
        delay = typeMs;
        next = { ...state, length: state.length + 1 };
      } else {
        delay = holdMs;
        next = { ...state, deleting: true };
      }
    } else if (state.length > 0) {
      delay = deleteMs;
      next = { ...state, length: state.length - 1 };
    } else {
      delay = pauseMs;
      next = { index: (state.index + 1) % words.length, length: 0, deleting: false };
    }

    const id = window.setTimeout(() => setState(next), delay);
    return () => window.clearTimeout(id);
  }, [state, words, reduced, typeMs, holdMs, deleteMs, pauseMs]);

  if (reduced || words.length === 0) {
    return { text: words[0] ?? "", index: 0, complete: true };
  }

  const word = words[state.index];
  return {
    text: word.slice(0, state.length),
    index: state.index,
    complete: !state.deleting && state.length === word.length,
  };
}
