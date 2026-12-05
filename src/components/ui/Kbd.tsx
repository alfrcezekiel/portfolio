import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex min-w-6 items-center justify-center rounded-[4px] border border-line bg-bg px-1.5 font-mono text-[11px] leading-5 text-muted",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
