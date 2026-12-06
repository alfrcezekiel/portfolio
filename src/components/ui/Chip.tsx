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
        "inline-flex max-w-full items-center rounded-chip border px-2 py-0.5 text-left font-mono text-xs leading-5 break-words",
        tone === "page" ? "border-line bg-surface text-muted" : "border-term-line bg-term-bar text-term-fg",
        className,
      )}
    >
      {children}
    </span>
  );
}
