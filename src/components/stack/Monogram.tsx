import type { StackItem } from "@/data/portfolio";
import { cn } from "@/lib/utils";

/** Colored two-letter badge for a stack item. */
export function Monogram({ item, className }: { item: StackItem; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[8px] font-mono font-bold",
        item.darkText ? "text-[#18181b]" : "text-white",
        className,
      )}
      style={{ backgroundColor: item.color }}
    >
      {item.monogram}
    </span>
  );
}
