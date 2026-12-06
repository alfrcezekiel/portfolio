import { useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import type { SectionId } from "@/data/portfolio";
import { scrollToTargetAfterDialog } from "@/lib/scroll";
import { NavList } from "@/components/nav/NavList";
import { Logo, NavFooter, SearchButton } from "@/components/nav/NavParts";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";

/** Top bar for phones and tablets (below lg): menu drawer, logo, search. */
export function Header({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  const pendingJump = useRef<SectionId | null>(null);

  const navigate = (id: SectionId) => {
    pendingJump.current = id;
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur supports-[backdrop-filter]:bg-bg/70 lg:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger
            aria-label="Open navigation menu"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-btn border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-fg"
          >
            <MenuIcon />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="palette-overlay fixed inset-0 z-50 bg-backdrop" />
            <Dialog.Content
              aria-describedby={undefined}
              onCloseAutoFocus={(e) => {
                const id = pendingJump.current;
                if (!id) return; // Radix returns focus to the menu button.
                pendingJump.current = null;
                e.preventDefault();
                scrollToTargetAfterDialog(id);
              }}
              className="drawer-content fixed inset-y-0 left-0 z-50 flex w-[min(20rem,85vw)] flex-col border-r border-line bg-bg"
            >
              <div className="flex items-center justify-between gap-2 px-4 pt-3">
                <Logo
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("about");
                  }}
                />
                <Dialog.Close
                  aria-label="Close navigation menu"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-btn text-muted hover:text-fg"
                >
                  <CloseIcon />
                </Dialog.Close>
              </div>
              <Dialog.Title className="sr-only">Navigation</Dialog.Title>
              <nav aria-label="Sections" className="mt-2 min-h-0 flex-1 overflow-y-auto px-4 pb-4">
                <NavList active={active} onNavigate={navigate} />
              </nav>
              <div className="border-t border-line px-4 py-3">
                <NavFooter />
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>

        <Logo className="ml-1" />
        <SearchButton compact className="ml-auto sm:hidden" />
        <SearchButton className="ml-auto hidden w-64 sm:inline-flex" />
      </div>
    </header>
  );
}
