import { useEffect, useRef, useState } from "react";
import { stack, stackCategories } from "@/data/portfolio";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Prompt, TerminalCard } from "@/components/ui/TerminalCard";

const LINE_MS = 280;
const MAX_LINES = 9;
const categoryLabel = Object.fromEntries(stackCategories.map((c) => [c.id, c.logLabel]));

/** Fake `npm install @iwiwi/stack`. Starts when scrolled into view. */
export function InstallLog() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduced = useReducedMotion();
  const total = stack.length;
  const [count, setCount] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!inView || reduced) return;
    setCount(0);
    const id = window.setInterval(() => {
      setCount((c) => {
        if (c + 1 >= total) window.clearInterval(id);
        return Math.min(c + 1, total);
      });
    }, LINE_MS);
    return () => window.clearInterval(id);
  }, [inView, reduced, run, total]);

  const shown = reduced ? total : count;
  const done = shown === total;
  const pct = Math.round((shown / total) * 100);

  const lines = stack.slice(0, shown).map((item) => ({
    key: item.pkg,
    node: (
      <>
        <span className="text-term-prompt">+</span>{" "}
        <span className="inline-block w-[15ch] text-term-fg">{item.pkg}</span>
        <span className="text-term-muted">{categoryLabel[item.category]}</span>
      </>
    ),
  }));
  if (done) {
    lines.push({
      key: "done",
      node: (
        <span className="text-term-prompt">
          ✓ added {total} packages · 0 vulnerabilities
        </span>
      ),
    });
  }
  const visible = lines.slice(-MAX_LINES);

  const replay = (
    <button
      type="button"
      onClick={() => setRun((r) => r + 1)}
      disabled={reduced}
      className="-my-1 inline-flex min-h-11 items-center rounded-chip px-2 text-xs text-term-muted transition-colors hover:text-term-fg disabled:opacity-50"
    >
      <span aria-hidden="true">↻&nbsp;</span>replay
    </button>
  );

  return (
    <div ref={ref}>
      <TerminalCard title="install.log" actions={replay}>
        <Prompt>npm install @iwiwi/stack</Prompt>
        <div aria-hidden="true" className="mt-1 min-h-[216px] overflow-hidden whitespace-nowrap">
          {visible.map((line) => (
            <p key={line.key}>{line.node}</p>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div
            role="progressbar"
            aria-label="Install progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="h-2 flex-1 overflow-hidden rounded-full bg-term-bar"
          >
            <div className="h-full bg-term-prompt transition-[width] duration-200" style={{ width: `${pct}%` }} />
          </div>
          <span className="w-10 text-right text-xs text-term-muted">{pct}%</span>
        </div>
      </TerminalCard>
    </div>
  );
}
