import { useEffect, useState } from "react";
import { stack, stackCategories } from "@/data/portfolio";
import { onStackFilterRequest, type StackFilter } from "@/lib/stack-filter";
import { Monogram } from "@/components/stack/Monogram";
import { cn } from "@/lib/utils";

const tabs: { id: StackFilter; label: string }[] = [
  { id: "all", label: "All" },
  ...stackCategories.map((c) => ({ id: c.id, label: c.label })),
];

/** Filter tabs plus tiles that fade up (45ms stagger) on every filter change. */
export function StackGrid() {
  const [filter, setFilter] = useState<StackFilter>("all");

  useEffect(() => onStackFilterRequest(setFilter), []);

  const items = filter === "all" ? stack : stack.filter((s) => s.category === filter);
  const countFor = (id: StackFilter) => (id === "all" ? stack.length : stack.filter((s) => s.category === id).length);

  return (
    <div id="stack-grid" tabIndex={-1} data-focus-target className="scroll-mt-24">
      <div role="group" aria-label="Filter tech stack" className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = tab.id === filter;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(tab.id)}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-btn border px-3 text-sm transition-colors",
                active
                  ? "border-accent bg-accent-tint text-fg"
                  : "border-line bg-surface text-muted hover:border-accent hover:text-fg",
              )}
            >
              {tab.label}
              <span className={cn("font-mono text-xs", active ? "text-accent" : "text-muted")}>{countFor(tab.id)}</span>
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {items.length} technologies
      </p>

      <ul className="mt-5 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:grid-cols-3 sm:gap-3">
        {items.map((item, i) => (
          <li
            key={`${filter}-${item.name}`}
            className="fade-up flex min-w-0 items-center gap-2.5 rounded-card border border-line bg-surface p-2.5 sm:gap-3 sm:p-3 transition-transform duration-200 hover:-translate-y-1 hover:-rotate-1 hover:shadow-[0_10px_24px_-12px_rgb(0_0_0/0.25)]"
            style={{ animationDelay: `${i * 45}ms` }}
          >
            <Monogram item={item} className="size-9 text-xs sm:size-10 sm:text-sm" />
            <div className="min-w-0">
              <p className="leading-snug font-medium">{item.name}</p>
              <p className="font-mono text-[11px] leading-snug text-muted">used in {item.usedIn}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
