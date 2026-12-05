import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ChipProps {
  children: ReactNode;
  /** `term` is for chips inside dark terminal windows. */
  tone?: "page" | "term";
  className?: string;
}

export function Chip({ children, tone = "page", className }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-chip border px-2 py-0.5 font-mono text-xs leading-5",
        tone === "page" ? "border-line bg-surface text-muted" : "border-term-line bg-term-bar text-term-fg",
        className,
      )}
    >
      {children}
    </span>
  );
}
