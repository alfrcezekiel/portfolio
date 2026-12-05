import type { ReactNode } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import { sectionCommands, type SectionId } from "@/data/portfolio";
import { cn } from "@/lib/utils";

interface SectionProps {
  id: SectionId;
  children: ReactNode;
  className?: string;
  /** Set false when the section renders its own heading with id `${id}-title`. */
  withHeading?: boolean;
}

/** A page section. Focusable so the palette and nav links can move focus here. */
export function Section({ id, children, className, withHeading = true }: SectionProps) {
  const heading = id in sectionCommands ? sectionCommands[id as keyof typeof sectionCommands] : null;
  return (
    <section
      id={id}
      tabIndex={-1}
      data-focus-target
      aria-labelledby={`${id}-title`}
      className={cn("mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20", className)}
    >
      {withHeading && heading && (
        <SectionHeading id={`${id}-title`} index={heading.index} command={heading.command} title={heading.title} />
      )}
      {children}
    </section>
  );
}
