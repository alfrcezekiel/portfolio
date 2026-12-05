/** True on macOS / iOS, where the palette shortcut is shown as ⌘K. */
export const isApple =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);

export const paletteShortcutLabel = isApple ? "⌘K" : "Ctrl K";
