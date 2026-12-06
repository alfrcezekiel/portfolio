import type { MouseEventHandler } from "react";
import { contact, site } from "@/data/portfolio";
import { useUi } from "@/context/ui";
import { paletteShortcutLabel } from "@/lib/platform";
import { cn } from "@/lib/utils";
import { JumpLink } from "@/components/ui/JumpLink";
import { Kbd } from "@/components/ui/Kbd";
import { GitHubIcon, LinkedInIcon, SearchIcon } from "@/components/ui/icons";

/** `~/fric_` logo that jumps back to the top. */
export function Logo({ className, onClick }: { className?: string; onClick?: MouseEventHandler<HTMLAnchorElement> }) {
  return (
    <JumpLink
      target="about"
      onClick={onClick}
      className={cn("inline-flex min-h-11 items-center font-mono text-base font-semibold text-fg", className)}
      aria-label="Fric, back to top"
    >
      ~/fric<span className="text-accent">_</span>
    </JumpLink>
  );
}

/** "Search or jump to… ⌘K" button that opens the command palette. */
export function SearchButton({
  compact = false,
  label = "Search or jump to…",
  className,
}: {
  compact?: boolean;
  label?: string;
  className?: string;
}) {
  const { openPalette } = useUi();
  return (
    <button
      type="button"
      onClick={(e) => openPalette(e.currentTarget)}
      aria-haspopup="dialog"
      aria-label="Search or jump to a section"
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-btn border border-line bg-surface px-3 text-sm text-muted transition-colors hover:border-accent hover:text-fg",
        className,
      )}
    >
      <SearchIcon />
      {compact ? (
        <span className="font-mono text-xs" aria-hidden="true">
          ⌘
        </span>
      ) : (
        <>
          <span className="flex-1 truncate text-left">{label}</span>
          <Kbd>{paletteShortcutLabel}</Kbd>
        </>
      )}
    </button>
  );
}

/** GitHub, LinkedIn and résumé links at the bottom of the sidebar and drawer. */
export function NavFooter() {
  const link = "inline-flex min-h-11 items-center gap-3 rounded-btn px-3 font-mono text-xs text-muted transition-colors hover:text-accent";
  return (
    <ul className="flex flex-col">
      <li>
        <a href={contact.github.href} target="_blank" rel="noopener noreferrer" className={link}>
          <GitHubIcon width={16} height={16} /> GitHub<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </li>
      <li>
        <a href={contact.linkedin.href} target="_blank" rel="noopener noreferrer" className={link}>
          <LinkedInIcon width={16} height={16} /> LinkedIn<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </li>
      <li>
        <a href={site.resumeHref} download={site.resumeFileName} className={link}>
          <span aria-hidden="true" className="w-4 text-center">
            ↓
          </span>
          Résumé
        </a>
      </li>
    </ul>
  );
}
