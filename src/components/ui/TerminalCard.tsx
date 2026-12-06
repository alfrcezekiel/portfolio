import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TerminalCardProps {
  title: string;
  children: ReactNode;
  /** Right side of the title bar (e.g. a replay button). */
  actions?: ReactNode;
  /** Bar under the body (e.g. the command prompt). */
  footer?: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** Dark terminal window frame: title bar with traffic lights, mono body. */
export function TerminalCard({ title, children, actions, footer, className, bodyClassName }: TerminalCardProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-card border border-term-line bg-term font-mono text-[13px] leading-6 text-term-fg shadow-[0_20px_50px_-20px_rgb(0_0_0/0.45)]",
        className,
      )}
    >
      <div className="flex min-h-10 items-center gap-3 bg-term-bar px-4">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="size-3 rounded-full bg-[#f87171]" />
          <span className="size-3 rounded-full bg-[#fbbf24]" />
          <span className="size-3 rounded-full bg-[#34d399]" />
        </span>
        <span className="flex-1 truncate text-center text-xs text-term-muted">{title}</span>
        <span className="flex min-w-12 justify-end">{actions}</span>
      </div>
      <div className={cn("p-4 sm:p-5", bodyClassName)}>{children}</div>
      {footer}
    </div>
  );
}

/** `➜ ~ command` prompt line. */
export function Prompt({ children }: { children: ReactNode }) {
  return (
    <p>
      <span aria-hidden="true" className="text-term-prompt">
        ➜
      </span>{" "}
      <span className="text-term-path">~</span> <span className="text-term-fg">{children}</span>
    </p>
  );
}
