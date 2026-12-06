import type { AnchorHTMLAttributes, ReactNode } from "react";
import { JumpLink } from "@/components/ui/JumpLink";
import { cn } from "@/lib/utils";

type Variant = "solid" | "outline" | "outline-dark";

const variants: Record<Variant, string> = {
  solid: "bg-accent text-accent-fg border-accent hover:bg-accent-hover hover:border-accent-hover",
  outline: "border-line bg-surface text-fg hover:border-accent hover:text-accent",
  "outline-dark": "border-term-line text-term-fg hover:border-term-role hover:text-term-role",
};

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant;
  /** In-page section id: smooth-scrolls there and moves focus. */
  jumpTo?: string;
  children: ReactNode;
}

/** An <a> styled as a button (10px radius, 44px tall). */
export function ButtonLink({ variant = "solid", jumpTo, className, children, ...rest }: ButtonLinkProps) {
  const classes = cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-btn border px-5 text-sm font-medium transition-colors",
    variants[variant],
    className,
  );
  if (jumpTo) {
    return (
      <JumpLink target={jumpTo} className={classes} {...rest}>
        {children}
      </JumpLink>
    );
  }
  return (
    <a className={classes} {...rest}>
      {children}
    </a>
  );
}
