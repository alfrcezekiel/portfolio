import { useId } from "react";
import type { Logo } from "@/data/portfolio";
import { contrast } from "@/lib/color";
import { cn } from "@/lib/utils";

// Tile backgrounds in light and dark mode (--surface).
const LIGHT_SURFACE = "#ffffff";
const DARK_SURFACE = "#18181b";
// WCAG 1.4.11: graphics need 3:1 against what is next to them.
const MIN_CONTRAST = 3;

/** Black, white or gray (no hue): these switch to the text color in dark mode. */
function isGray(hex: string): boolean {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return Math.max(r, g, b) - Math.min(r, g, b) < 38;
}

/** Suffix every id (and its references) so repeated logos don't share ids. */
function scopeIds(svg: string, scope: string): string {
  return svg.replace(/(id="|href="#|url\(#)([^")]+)/g, (_, prefix: string, id: string) => `${prefix}${id}-${scope}`);
}

/**
 * Brand logo. Single-color logos keep their brand color: pale ones get a dark
 * chip in light mode, dark colored ones get a light chip in dark mode, and
 * black or gray ones switch to the text color in dark mode.
 * Full-color logos render as they are.
 */
export function StackLogo({ logo, className }: { logo: Logo; className?: string }) {
  const scope = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const viewBox = logo.viewBox ?? "0 0 24 24";

  if (logo.fullColorSvg) {
    return (
      <span aria-hidden="true" className={cn("inline-flex items-center justify-center", className)}>
        <svg
          viewBox={viewBox}
          className="size-[72%]"
          focusable="false"
          dangerouslySetInnerHTML={{ __html: scopeIds(logo.fullColorSvg, scope) }}
        />
      </span>
    );
  }

  const color = `#${logo.hex}`;
  return (
    <span
      aria-hidden="true"
      data-light-ok={contrast(color, LIGHT_SURFACE) >= MIN_CONTRAST}
      data-dark-ok={contrast(color, DARK_SURFACE) >= MIN_CONTRAST}
      data-mono={isGray(color)}
      className={cn("stack-logo inline-flex items-center justify-center rounded-[10px]", className)}
      style={{ "--logo": color } as React.CSSProperties}
    >
      <svg viewBox={viewBox} className="size-[72%]" fill="currentColor" focusable="false">
        <path d={logo.path} />
      </svg>
    </span>
  );
}
