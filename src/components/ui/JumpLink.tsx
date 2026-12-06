import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { scrollToTarget } from "@/lib/scroll";

interface JumpLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  target: string;
}

/** In-page link that smooth-scrolls to `target` and moves focus there. */
export function JumpLink({ target, onClick, ...rest }: JumpLinkProps) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    scrollToTarget(target);
  };
  return <a href={`#${target}`} onClick={handleClick} {...rest} />;
}
