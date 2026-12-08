import { useMemo, useRef, useState, type RefObject } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Command, useCommandState } from "cmdk";
import { useTheme } from "@/context/theme";
import { buildPaletteGroups, paletteFilter, type PaletteItem, type PaletteRun } from "@/lib/palette-items";
import type { RevealOrigin } from "@/lib/theme-transition";
import { Kbd } from "@/components/ui/Kbd";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Element that gets focus back when the palette closes without a jump. */
  returnFocus: RefObject<HTMLElement | null>;
  /**
   * Runs the action items (download, copy, theme). `origin`, in viewport pixels, is where an
   * animated action starts (the theme reveal grows from the bottom-left corner).
   */
  onAction: (run: Extract<PaletteRun, { type: "action" }>, origin?: RevealOrigin) => Promise<void> | void;
  /** Jumps to an in-page target after the palette has closed. */
  onJump: (run: Extract<PaletteRun, { type: "jump" }>) => void;
}

function Hint({ hint }: { hint: PaletteItem["hint"] }) {
  if (!hint.text) return null;
  if (hint.keys) {
    return (
      <span className="flex gap-1" aria-hidden="true">
        {hint.text.split(" ").map((k) => (
          <Kbd key={k}>{k}</Kbd>
        ))}
      </span>
    );
  }
  return <span className="font-mono text-xs text-muted">{hint.text}</span>;
}

function Footer() {
  const count = useCommandState((s) => s.filtered.count);
  return (
    <div className="flex min-h-11 items-center gap-4 border-t border-line px-4 font-mono text-xs text-muted">
      <span className="hidden items-center gap-1 sm:flex">
        <Kbd>↑</Kbd>
        <Kbd>↓</Kbd> navigate
      </span>
      <span className="hidden items-center gap-1 sm:flex">
        <Kbd>↵</Kbd> open
      </span>
      <span className="hidden items-center gap-1 sm:flex">
        <Kbd>esc</Kbd> close
      </span>
      <span className="ml-auto" aria-live="polite">
        {count} {count === 1 ? "result" : "results"}
      </span>
    </div>
  );
}

export function CommandPalette({ open, onOpenChange, returnFocus, onAction, onJump }: CommandPaletteProps) {
  const { isDark } = useTheme();
  const [search, setSearch] = useState("");
  const pendingJump = useRef<Extract<PaletteRun, { type: "jump" }> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const groups = useMemo(() => buildPaletteGroups({ isDark }), [isDark]);

  const select = (item: PaletteItem) => {
    if (item.run.type === "jump") {
      pendingJump.current = item.run;
    } else if (item.run.action === "toggle-theme") {
      // The new theme grows from the bottom-left corner of the page, and the palette stays open so
      // the theme can be toggled again straight away.
      void onAction(item.run, { x: 0, y: window.innerHeight });
      // A click leaves focus on the list; put it back in the search box for the next command.
      inputRef.current?.focus({ preventScroll: true });
      return;
    } else {
      onAction(item.run);
    }
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="palette-overlay fixed inset-0 z-50 bg-backdrop" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={() => setSearch("")}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            const jump = pendingJump.current;
            pendingJump.current = null;
            if (jump) {
              onJump(jump);
            } else if (returnFocus.current?.isConnected) {
              returnFocus.current.focus();
            }
          }}
          className="palette-content fixed inset-0 z-50 flex flex-col overflow-hidden bg-surface text-fg sm:inset-auto sm:top-[12vh] sm:left-1/2 sm:max-h-[min(560px,76vh)] sm:w-[min(640px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:rounded-card sm:border sm:border-line sm:shadow-[0_30px_80px_-20px_rgb(0_0_0/0.45)]"
        >
          <Dialog.Title className="sr-only">Command palette</Dialog.Title>
          <Command label="Command palette" filter={paletteFilter} loop className="flex min-h-0 flex-1 flex-col">
            <div className="flex min-h-14 items-center gap-3 border-b border-line px-4">
              <span aria-hidden="true" className="font-mono text-accent">
                ❯
              </span>
              <Command.Input
                ref={inputRef}
                value={search}
                onValueChange={setSearch}
                placeholder="Type a command or search…"
                className="min-h-11 flex-1 bg-transparent font-mono text-base text-fg outline-none placeholder:text-muted sm:text-sm"
              />
              <Dialog.Close className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-chip font-mono text-xs text-muted hover:text-fg">
                <Kbd>esc</Kbd>
                <span className="sr-only">Close</span>
              </Dialog.Close>
            </div>

            <Command.List className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-2 sm:max-h-[420px]">
              <Command.Empty className="px-4 py-8 font-mono text-sm text-muted">
                <p>
                  <span className="text-accent">zsh:</span> command not found: {search}
                </p>
                <p className="mt-1">Try "projects", "resume" or "email".</p>
              </Command.Empty>

              {groups.map((group) => (
                <Command.Group
                  key={group.heading}
                  heading={group.heading}
                  className="[&_[cmdk-group-heading]]:px-4 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted [&_[cmdk-group-heading]]:uppercase"
                >
                  {group.items.map((item) => (
                    <Command.Item
                      key={item.id}
                      value={item.id}
                      keywords={[item.label, item.sub, group.heading]}
                      onSelect={() => select(item)}
                      className="palette-item flex min-h-12 cursor-pointer items-center gap-3 px-4 py-1.5"
                    >
                      <span aria-hidden="true" data-palette-icon className="w-5 shrink-0 text-center font-mono text-accent">
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm">{item.label}</span>
                        {item.sub && <span className="block truncate text-xs text-muted">{item.sub}</span>}
                      </span>
                      <Hint hint={item.hint} />
                    </Command.Item>
                  ))}
                </Command.Group>
              ))}
            </Command.List>

            <Footer />
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
