/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./layouts/**/*.{js,jsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Keep utility classes aligned with the pink-to-violet brand tokens in globals.css.
        brand: {
          DEFAULT: "var(--color-brand)",
          hover: "var(--color-brand-hover)",
          active: "var(--color-brand-active)",
          pink: "#ec4899",
          magenta: "#c026d3",
          violet: "#7c3aed",
          subtle: "var(--color-brand-light)",
          "subtle-active": "var(--color-brand-light)",
          50: "#fdf4ff",
          100: "#fae8ff",
          200: "#f5d0fe",
          300: "#f0abfc",
          400: "#e879f9",
          500: "#d946ef",
          600: "#c026d3",
          700: "#a21caf",
          800: "#86198f",
          900: "#701a75",
        },
        pink: {
          50: "#fdf2f8",
          100: "#fce7f3",
          500: "#ec4899",
          600: "#db2777",
          700: "#be185d",
        },
        violet: {
          50: "#f5f3ff",
          100: "#ede9fe",
          300: "#c4b5fd",
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#7c3aed",
          700: "#6d28d9",
          800: "#5b21b6",
          900: "#4c1d95",
        },
        correct: {
          light: "#dcfce7",
          DEFAULT: "#16a34a",
          dark: "#15803d",
        },
        incorrect: {
          light: "#fee2e2",
          DEFAULT: "#dc2626",
          dark: "#b91c1c",
        },
        warning: {
          light: "#fef9c3",
          DEFAULT: "#ca8a04",
          dark: "#a16207",
        },
        surface: {
          DEFAULT: "var(--md-sys-color-surface)",
          subtle: "var(--color-bg-subtle)",
          muted: "var(--color-bg-muted)",
          border: "var(--color-border)",
          "border-strong": "var(--color-border-strong)",
        },
      },
      fontFamily: {
        display: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
      },
      fontSize: {
        "fluid-sm": "clamp(0.875rem, 0.85rem + 0.125vw, 1rem)",
        "fluid-base": "clamp(1rem, 0.95rem + 0.25vw, 1.125rem)",
        "fluid-lg": "clamp(1.125rem, 1rem + 0.5vw, 1.375rem)",
        "fluid-xl": "clamp(1.5rem, 1.25rem + 1vw, 2.5rem)",
        "fluid-2xl": "clamp(2rem, 1.5rem + 2vw, 4rem)",
      },
      spacing: {
        "safe-top": "env(safe-area-inset-top, 0)",
        "safe-bottom": "env(safe-area-inset-bottom, 0)",
      },
      minHeight: {
        touch: "2.75rem",
        "touch-tv": "3.5rem",
      },
      borderRadius: {
        card: "1rem",
        btn: "0.75rem",
      },
      backgroundImage: {
        "brand-gradient": "var(--brand-gradient)",
        "brand-gradient-hover": "var(--brand-gradient-hover)",
      },
      boxShadow: {
        card: "0 0.125rem 0.625rem rgb(31 24 67 / 0.045), 0 0.0625rem 0.125rem rgb(31 24 67 / 0.035)",
        "card-hover": "0 0.5rem 1.5rem rgb(31 24 67 / 0.09)",
        modal: "0 1.5rem 4.375rem -1.125rem rgb(25 23 43 / 0.28)",
      },
      animation: {
        "fade-in": "fadeIn 150ms ease-out",
        "slide-up": "slideUp 200ms ease-out",
        "scale-in": "scaleIn 150ms ease-out",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(0.5rem)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
      },
      screens: {
        tv: "90rem",
      },
    },
  },
  plugins: [],
};
