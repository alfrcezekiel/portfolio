import { createContext, useContext } from "react";

export interface UiState {
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  /** Opens the palette; focus returns to `trigger` (or the focused element) on close. */
  openPalette: (trigger?: HTMLElement | null) => void;
  showToast: (message: string) => void;
}

export const UiContext = createContext<UiState | null>(null);

export function useUi(): UiState {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi must be used inside <UiProvider>");
  return ctx;
}
