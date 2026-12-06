import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ActivityCardProps {
  title: string;
  /** Mono label above the title, e.g. `github.com/alfrcezekiel`. */
  source: string;
  /** Link to the profile, shown top right. */
  href?: string;
  hrefLabel?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

/** Shared frame for the GitHub, WakaTime and Strava cards. */
export function ActivityCard({ title, source, href, hrefLabel, children, footer, className }: ActivityCardProps) {
  return (
    <article data-reveal="up" className={cn("flex min-w-0 flex-col rounded-card border border-line bg-surface p-4 sm:p-5", className)}>
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <p className="truncate font-mono text-xs text-accent">{source}</p>
          <h3 className="mt-1 font-semibold">{title}</h3>
        </div>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="-my-2 inline-flex min-h-11 items-center font-mono text-xs text-accent hover:text-accent-hover hover:underline"
          >
            {hrefLabel} <span aria-hidden="true">&nbsp;↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </header>
      <div className="mt-4 flex-1">{children}</div>
      {footer && <footer className="mt-4 border-t border-line pt-3 font-mono text-xs text-muted">{footer}</footer>}
    </article>
  );
}

/** Shown while a feed loads, or in place of it when it isn't available. */
export function ActivityNote({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="flex min-h-28 flex-col items-center justify-center gap-1 rounded-btn border border-dashed border-line px-4 py-6 text-center font-mono text-sm text-muted">
      <p>{children}</p>
      {hint && import.meta.env.DEV && <p className="text-xs">dev hint: {hint}</p>}
    </div>
  );
}
