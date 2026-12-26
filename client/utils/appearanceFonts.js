export const DEFAULT_FONT_FAMILY = "brand";

// Typography is part of the Kyu-R identity, not a user preference.
// This also clears legacy per-device font overrides from earlier versions.
export function normalizeFontFamily() {
  return DEFAULT_FONT_FAMILY;
}

export function applyFontFamily() {
  const root = document.documentElement;
  root.removeAttribute("data-font-mode");
  root.removeAttribute("data-font-family");
  document.getElementById("kyu-r-selected-font")?.remove();
  document.getElementById("kyu-r-reading-font")?.remove();
}
