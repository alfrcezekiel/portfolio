import { navLinks } from "@/data/portfolio";
import { useUi } from "@/context/ui";
import { paletteShortcutLabel } from "@/lib/platform";
import { JumpLink } from "@/components/ui/JumpLink";
import { Kbd } from "@/components/ui/Kbd";
import { SearchIcon } from "@/components/ui/icons";

export function Header() {
  const { openPalette } = useUi();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur supports-[backdrop-filter]:bg-bg/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <JumpLink
          target="about"
          className="inline-flex min-h-11 items-center font-mono text-base font-semibold text-fg"
          aria-label="Iwiwi, back to top"
        >
          ~/iwiwi<span className="text-accent">_</span>
        </JumpLink>

        <nav aria-label="Sections" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.id}>
                <JumpLink
                  target={link.id}
                  className="inline-flex min-h-11 items-center rounded-chip px-2.5 font-mono text-sm text-muted transition-colors hover:text-accent"
                >
                  {link.label}
                </JumpLink>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          onClick={(e) => openPalette(e.currentTarget)}
          aria-haspopup="dialog"
          aria-label="Search or jump to a section"
          className="ml-auto inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-btn border border-line bg-surface px-3 text-sm text-muted transition-colors hover:border-accent hover:text-fg lg:ml-2"
        >
          <SearchIcon />
          <span className="hidden sm:inline">Search or jump to…</span>
          <Kbd className="hidden sm:inline-flex">{paletteShortcutLabel}</Kbd>
          <span className="font-mono text-xs sm:hidden" aria-hidden="true">
            ⌘
          </span>
        </button>
      </div>
    </header>
  );
}
