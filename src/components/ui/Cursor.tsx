import { cn } from "@/lib/utils";

/** Blinking block cursor (1s steps). Decorative. */
export function Cursor({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("cursor", className)} />;
}
