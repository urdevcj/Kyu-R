export const FONT_FAMILIES = [
  {
    value: "brand",
    label: "Plus Jakarta Sans",
    description: "Kyu-R brand font · Modern sans-serif",
    cssFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    googleFamily: "Plus+Jakarta+Sans",
    weights: "400;500;600;700;800",
  },
  {
    value: "inter",
    label: "Inter",
    description: "Neutral, highly legible interface sans-serif",
    cssFamily: "'Inter', system-ui, sans-serif",
    googleFamily: "Inter",
    weights: "400;500;600;700",
  },
  {
    value: "source-serif",
    label: "Source Serif 4",
    description: "Book-like serif · Recommended for long reading",
    cssFamily: "'Source Serif 4', Georgia, serif",
    googleFamily: "Source+Serif+4",
    weights: "400;500;600;700",
  },
  {
    value: "lora",
    label: "Lora",
    description: "Warm, contemporary serif",
    cssFamily: "'Lora', Georgia, serif",
    googleFamily: "Lora",
    weights: "400;500;600;700",
  },
  {
    value: "newsreader",
    label: "Newsreader",
    description: "Editorial serif with a literary feel",
    cssFamily: "'Newsreader', Georgia, serif",
    googleFamily: "Newsreader",
    weights: "400;500;600;700",
  },
];

export const DEFAULT_FONT_FAMILY = "brand";

export function normalizeFontFamily(value) {
  return FONT_FAMILIES.some((font) => font.value === value) ? value : DEFAULT_FONT_FAMILY;
}

export function applyFontFamily(value) {
  const fontValue = normalizeFontFamily(value);
  const font = FONT_FAMILIES.find((item) => item.value === fontValue);
  const root = document.documentElement;

  root.dataset.fontFamily = fontValue;

  const linkId = "kyu-r-selected-font";
  let link = document.getElementById(linkId);

  if (fontValue === DEFAULT_FONT_FAMILY) {
    link?.remove();
    return;
  }

  if (!link) {
    link = document.createElement("link");
    link.id = linkId;
    link.rel = "stylesheet";
    link.href = "";
    document.head.appendChild(link);
  }

  const href = `https://fonts.googleapis.com/css2?family=${font.googleFamily}:wght@${font.weights.replaceAll(";", ";")}&display=swap`;
  if (link.href !== href) link.href = href;
}
