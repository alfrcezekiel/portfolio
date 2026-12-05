import { profile } from "@/data/portfolio";
import { useUi } from "@/context/ui";
import { paletteShortcutLabel } from "@/lib/platform";
import { Chip } from "@/components/ui/Chip";
import { Cursor } from "@/components/ui/Cursor";
import { Prompt, TerminalCard } from "@/components/ui/TerminalCard";

interface HeroTerminalProps {
  role: string;
  roleIndex: number;
  roleCount: number;
}

/** The `iwiwi@iloilo — zsh` window. On phones only `echo $ROLE` and the prompt show. */
export function HeroTerminal({ role, roleIndex, roleCount }: HeroTerminalProps) {
  const { openPalette } = useUi();

  const promptBar = (
    <button
      type="button"
      onClick={(e) => openPalette(e.currentTarget)}
      aria-haspopup="dialog"
      aria-label="Open the command palette"
      className="flex min-h-12 w-full items-center gap-3 border-t border-term-line px-4 text-left text-term-muted transition-colors hover:bg-term-bar hover:text-term-fg sm:px-5"
    >
      <span aria-hidden="true" className="text-term-prompt">
        ❯
      </span>
      <span className="flex-1">
        <span className="hidden sm:inline">Type a command…</span>
        <span className="sm:hidden">Tap to search…</span>
      </span>
      <kbd className="hidden rounded-[4px] border border-term-line px-1.5 text-[11px] sm:inline">
        {paletteShortcutLabel}
      </kbd>
    </button>
  );

  return (
    <TerminalCard title="iwiwi@iloilo — zsh" footer={promptBar} bodyClassName="space-y-1">
      <div className="hidden sm:block">
        <Prompt>whoami</Prompt>
        <p className="mb-3 text-term-muted">
          {profile.name.replace("Ezekiel", `Ezekiel "${profile.nickname}"`)}
        </p>
      </div>

      <Prompt>echo $ROLE</Prompt>
      <p className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4" aria-hidden="true">
        <span className="min-h-6 text-term-role">
          {role}
          <Cursor />
        </span>
        <span className="text-xs text-term-muted">
          role {roleIndex + 1}/{roleCount}
        </span>
      </p>

      <div className="hidden sm:block">
        <Prompt>ls ./stack</Prompt>
        <ul className="mt-1 mb-3 flex flex-wrap gap-1.5" aria-label="Main stack">
          {profile.heroStack.map((tech) => (
            <li key={tech}>
              <Chip tone="term">{tech}</Chip>
            </li>
          ))}
        </ul>

        <Prompt>cat status.txt</Prompt>
        <dl className="text-term-muted">
          <div>
            <dt className="inline text-term-path">location: </dt>
            <dd className="inline">{profile.locationShort}</dd>
          </div>
          <div>
            <dt className="inline text-term-path">status: </dt>
            <dd className="inline">{profile.status}</dd>
          </div>
        </dl>
      </div>
    </TerminalCard>
  );
}
