/**
 * Puts a theme on the page: the `.dark` class on <html> and the browser's theme-color.
 * Runs during React's commit (useLayoutEffect), so inside a view-transition callback the
 * new theme is already on the page when the browser takes its "after" snapshot.
 */
export function applyThemeToDocument(isDark: boolean) {
  document.documentElement.classList.toggle("dark", isDark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? "#0c0a09" : "#fafaf9");
}
