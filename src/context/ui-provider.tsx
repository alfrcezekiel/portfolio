import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { UiContext } from "@/context/ui";
import { useTheme } from "@/context/theme";
import { contact, site, type SectionId } from "@/data/portfolio";
import type { PaletteRun } from "@/lib/palette-items";
import { scrollToTarget } from "@/lib/scroll";
import { goShortcuts } from "@/lib/shortcuts";
import { requestStackFilter } from "@/lib/stack-filter";
import { CommandPalette } from "@/components/palette/CommandPalette";
import { Toast, type ToastMessage } from "@/components/ui/Toast";

const TOAST_MS = 2400;
const GO_WINDOW_MS = 1200;

function isTypingTarget(el: EventTarget | null) {
  return el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
}

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  if (!ok) throw new Error("copy failed");
}

/** Owns the command palette, its shortcuts (⌘K / Ctrl+K, "g x") and the toast. */
export function UiProvider({ children }: { children: ReactNode }) {
  const { toggleTheme } = useTheme();
  const [paletteOpen, setPaletteOpenState] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  const openRef = useRef(false);

  const setPaletteOpen = useCallback((open: boolean, trigger?: HTMLElement | null) => {
    if (open) {
      const active = document.activeElement;
      returnFocus.current = trigger ?? (active instanceof HTMLElement && active !== document.body ? active : null);
    }
    openRef.current = open;
    setPaletteOpenState(open);
  }, []);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const showToast = useCallback((message: string) => {
    setToast((prev) => ({ id: (prev?.id ?? 0) + 1, text: message }));
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), TOAST_MS);
  }, []);

  // ⌘K / Ctrl+K anywhere; "g" then a letter jumps to a section.
  useEffect(() => {
    let goPressedAt = 0;
    const byKey = Object.fromEntries(Object.entries(goShortcuts).map(([id, key]) => [key, id as SectionId]));

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(!openRef.current);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      if (openRef.current) return;

      const key = e.key.toLowerCase();
      if (goPressedAt && Date.now() - goPressedAt < GO_WINDOW_MS && byKey[key]) {
        e.preventDefault();
        goPressedAt = 0;
        scrollToTarget(byKey[key]);
        return;
      }
      goPressedAt = key === "g" ? Date.now() : 0;
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setPaletteOpen]);

  const onJump = useCallback((run: Extract<PaletteRun, { type: "jump" }>) => {
    if (run.stackFilter) requestStackFilter(run.stackFilter);
    // The dialog locks body scroll (data-scroll-locked). Releasing that lock in the
    // middle of a smooth scroll cancels it, so wait until it is gone (max ~0.5s).
    const started = performance.now();
    const go = () => {
      if (document.body.hasAttribute("data-scroll-locked") && performance.now() - started < 500) {
        requestAnimationFrame(go);
        return;
      }
      scrollToTarget(run.target);
    };
    requestAnimationFrame(go);
  }, []);

  const onAction = useCallback(
    (run: Extract<PaletteRun, { type: "action" }>) => {
      switch (run.action) {
        case "download-resume": {
          const a = document.createElement("a");
          a.href = site.resumeHref;
          a.download = site.resumeFileName;
          a.click();
          break;
        }
        case "copy-email":
          copyText(contact.email).then(
            () => showToast("Email copied to clipboard"),
            () => showToast(`Couldn't copy. Email: ${contact.email}`),
          );
          break;
        case "toggle-theme":
          toggleTheme();
          break;
      }
    },
    [showToast, toggleTheme],
  );

  const value = useMemo(
    () => ({
      paletteOpen,
      setPaletteOpen,
      openPalette: (trigger?: HTMLElement | null) => setPaletteOpen(true, trigger),
      showToast,
    }),
    [paletteOpen, setPaletteOpen, showToast],
  );

  return (
    <UiContext.Provider value={value}>
      {children}
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        returnFocus={returnFocus}
        onAction={onAction}
        onJump={onJump}
      />
      <Toast toast={toast} />
    </UiContext.Provider>
  );
}
