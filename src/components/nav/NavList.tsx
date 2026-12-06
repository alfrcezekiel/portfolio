import { navLinks, sectionCommands, type SectionId } from "@/data/portfolio";
import { cn } from "@/lib/utils";

interface NavListProps {
  active: string;
  /** Called with the section id; the caller scrolls (directly or after closing a drawer). */
  onNavigate: (id: SectionId) => void;
}

function indexOf(id: SectionId): string {
  return id in sectionCommands ? sectionCommands[id as keyof typeof sectionCommands].index : "~";
}

/** Numbered section links shared by the desktop sidebar and the mobile drawer. */
export function NavList({ active, onNavigate }: NavListProps) {
  return (
    <ul className="flex flex-col gap-0.5">
      {navLinks.map((link) => {
        const isActive = link.id === active;
        return (
          <li key={link.id}>
            <a
              href={`#${link.id}`}
              aria-current={isActive ? "location" : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                onNavigate(link.id);
              }}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-btn px-3 font-mono text-sm transition-colors",
                isActive
                  ? "bg-accent-tint text-fg shadow-[inset_3px_0_0_var(--accent)]"
                  : "text-muted hover:bg-surface hover:text-fg",
              )}
            >
              <span className={cn("w-5 text-xs", isActive ? "text-accent" : "text-muted")} aria-hidden="true">
                {indexOf(link.id)}
              </span>
              {link.label}
              {link.id === "activity" && <span className="ml-auto size-2 rounded-full bg-ok-fg" aria-hidden="true" />}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
