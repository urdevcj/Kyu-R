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
        brand: {
          DEFAULT: "#6172f3",
          hover: "#4e55e8",
          active: "#3e43cc",
          subtle: "#f0f4ff",
          "subtle-active": "#e0eaff",
          50:  "#f0f4ff",
          100: "#e0eaff",
          200: "#c7d7fe",
          300: "#a5bbfc",
          400: "#8098f9",
          500: "#6172f3",
          600: "#4e55e8",
          700: "#3e43cc",
          800: "#3238a4",
          900: "#2e3482",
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
          DEFAULT: "#ffffff",
          subtle:  "#f9fafb",
          muted:   "#f3f4f6",
          border:  "#e5e7eb",
        },
      },
      fontFamily: {
        display: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        body:    ["'Inter'", "system-ui", "sans-serif"],
      },
      fontSize: {
        "fluid-sm":   "clamp(0.875rem, 0.85rem + 0.125vw, 1rem)",
        "fluid-base": "clamp(1rem, 0.95rem + 0.25vw, 1.125rem)",
        "fluid-lg":   "clamp(1.125rem, 1rem + 0.5vw, 1.375rem)",
        "fluid-xl":   "clamp(1.5rem, 1.25rem + 1vw, 2.5rem)",
        "fluid-2xl":  "clamp(2rem, 1.5rem + 2vw, 4rem)",
      },
      spacing: {
        "safe-top":    "env(safe-area-inset-top, 0px)",
        "safe-bottom": "env(safe-area-inset-bottom, 0px)",
      },
      minHeight: {
        touch:    "44px",
        "touch-tv": "56px",
      },
      borderRadius: {
        card: "0.75rem",
        btn:  "0.5rem",
      },
      boxShadow: {
        card:   "0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.04)",
        "card-hover": "0 4px 12px 0 rgb(0 0 0 / 0.1)",
        modal:  "0 20px 60px -10px rgb(0 0 0 / 0.2)",
      },
      animation: {
        "fade-in":    "fadeIn 150ms ease-out",
        "slide-up":   "slideUp 200ms ease-out",
        "scale-in":   "scaleIn 150ms ease-out",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%":   { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%":   { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%":      { opacity: "0.6" },
        },
      },
      screens: {
        tv: "1440px",
      },
    },
  },
  plugins: [],
};