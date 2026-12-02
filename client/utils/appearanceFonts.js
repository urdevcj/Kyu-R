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
  { value: "dm-sans", label: "DM Sans", description: "Clean, contemporary sans-serif for everyday interfaces", cssFamily: "'DM Sans', system-ui, sans-serif", googleFamily: "DM+Sans", weights: "400;500;600;700;800" },
  { value: "manrope", label: "Manrope", description: "Modern geometric sans-serif with a clear, friendly tone", cssFamily: "'Manrope', system-ui, sans-serif", googleFamily: "Manrope", weights: "400;500;600;700;800" },
  { value: "roboto", label: "Roboto", description: "Familiar, practical sans-serif designed for digital interfaces", cssFamily: "'Roboto', Arial, sans-serif", googleFamily: "Roboto", weights: "400;500;600;700;800" },
  { value: "open-sans", label: "Open Sans", description: "Humanist sans-serif suited to clear everyday reading", cssFamily: "'Open Sans', Arial, sans-serif", googleFamily: "Open+Sans", weights: "400;500;600;700;800" },
  { value: "atkinson-hyperlegible", label: "Atkinson Hyperlegible", description: "Distinctive letterforms designed with low-vision legibility in mind", cssFamily: "'Atkinson Hyperlegible', system-ui, sans-serif", googleFamily: "Atkinson+Hyperlegible", weights: "400;700" },
  { value: "ibm-plex-sans", label: "IBM Plex Sans", description: "Structured, versatile sans-serif with a technical character", cssFamily: "'IBM Plex Sans', system-ui, sans-serif", googleFamily: "IBM+Plex+Sans", weights: "400;500;600;700" },
  { value: "nunito-sans", label: "Nunito Sans", description: "Approachable humanist sans-serif with soft, open forms", cssFamily: "'Nunito Sans', system-ui, sans-serif", googleFamily: "Nunito+Sans", weights: "400;500;600;700;800" },
  { value: "work-sans", label: "Work Sans", description: "Straightforward sans-serif tuned for screen-based text", cssFamily: "'Work Sans', system-ui, sans-serif", googleFamily: "Work+Sans", weights: "400;500;600;700;800" },
  { value: "merriweather", label: "Merriweather", description: "Robust serif for comfortable long-form reading", cssFamily: "'Merriweather', Georgia, serif", googleFamily: "Merriweather", weights: "400;500;600;700;800" },
  { value: "literata", label: "Literata", description: "Book-oriented serif designed for extended reading", cssFamily: "'Literata', Georgia, serif", googleFamily: "Literata", weights: "400;500;600;700;800" },
];

export const DEFAULT_FONT_FAMILY = "brand";

export function normalizeFontFamily(value) {
  return FONT_FAMILIES.some((font) => font.value === value) ? value : DEFAULT_FONT_FAMILY;
}

export function applyFontFamily(value, mode = "adaptive") {
  const fontValue = normalizeFontFamily(value);
  const font = FONT_FAMILIES.find((item) => item.value === fontValue);
  const root = document.documentElement;
  const fontMode = mode === "global" ? "global" : "adaptive";

  root.dataset.fontMode = fontMode;
  root.dataset.fontFamily = fontMode === "global" ? fontValue : DEFAULT_FONT_FAMILY;

  const selectedLinkId = "kyu-r-selected-font";
  const readingLinkId = "kyu-r-reading-font";
  let selectedLink = document.getElementById(selectedLinkId);
  let readingLink = document.getElementById(readingLinkId);

  if (fontMode === "global" && fontValue !== DEFAULT_FONT_FAMILY) {
    const href = `https://fonts.googleapis.com/css2?family=${font.googleFamily}:wght@${font.weights}&display=swap`;
    if (!selectedLink) {
      selectedLink = document.createElement("link");
      selectedLink.id = selectedLinkId;
      selectedLink.rel = "stylesheet";
      document.head.appendChild(selectedLink);
    }
    if (selectedLink.href !== href) selectedLink.href = href;
  } else {
    selectedLink?.remove();
  }

  if (fontMode === "adaptive") {
    const readingFont = FONT_FAMILIES.find((item) => item.value === "source-serif");
    const href = `https://fonts.googleapis.com/css2?family=${readingFont.googleFamily}:wght@${readingFont.weights}&display=swap`;
    if (!readingLink) {
      readingLink = document.createElement("link");
      readingLink.id = readingLinkId;
      readingLink.rel = "stylesheet";
      document.head.appendChild(readingLink);
    }
    if (readingLink.href !== href) readingLink.href = href;
  } else {
    readingLink?.remove();
  }
}
