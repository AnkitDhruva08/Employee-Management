/** @type {import('tailwindcss').Config} */
import defaultTheme from "tailwindcss/defaultTheme";

/**
 * EmployeeHub design system: "Cobalt & Aqua"
 * ------------------------------------------
 * Our own palette, derived from the EmployeeHub mark. Use ONLY these for UI chrome:
 *   brand: Cobalt, primary actions, links, focus, selection
 *   aqua:  Aqua, the secondary accent (highlights, gradients, active indicators)
 *   ink:   cool neutrals, all text, borders and surfaces
 * Status colours (emerald / amber / red / violet) are kept for meaning only:
 * success, warning, danger, epics.
 *
 * `slate`, `gray` and `neutral` are aliased to `ink`, and `blue`, `indigo` and `sky` to `brand`,
 * so third-party snippets automatically stay on-brand.
 */
const brand = {
  50: "#eef2ff",
  100: "#dfe6ff",
  200: "#c3d0ff",
  300: "#98adff",
  400: "#6a82ff",
  500: "#4560ff",
  600: "#2f44f2",
  700: "#2534d6",
  800: "#232ead",
  900: "#232d88",
  950: "#151a50",
};

const aqua = {
  50: "#ebfdfc",
  100: "#cdf8f6",
  200: "#a0f0ee",
  300: "#62e2e2",
  400: "#27cacd",
  500: "#0eaeb3",
  600: "#0b8b92",
  700: "#106f76",
  800: "#145960",
  900: "#164a51",
  950: "#062f35",
};

const ink = {
  50: "#f6f7fb",
  100: "#eef0f6",
  200: "#e1e5ef",
  300: "#c9cfdc",
  400: "#979fb4",
  500: "#6a728b",
  600: "#4e556c",
  700: "#3b4157",
  800: "#262b3e",
  900: "#171b2b",
  950: "#0c0f1c",
};

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand,
        aqua,
        ink,
        // aliases keep any stray utility on-brand
        slate: ink,
        gray: ink,
        neutral: ink,
        zinc: ink,
        blue: brand,
        indigo: brand,
        sky: brand,
        cyan: aqua,
        teal: aqua,
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', ...defaultTheme.fontFamily.sans],
        display: ['"Plus Jakarta Sans"', ...defaultTheme.fontFamily.sans],
        mono: ['"JetBrains Mono"', ...defaultTheme.fontFamily.mono],
      },
      borderRadius: {
        "4xl": "2rem",
      },
      boxShadow: {
        card: "0 1px 2px 0 rgb(12 15 28 / 0.04), 0 1px 3px 0 rgb(12 15 28 / 0.05)",
        "card-hover": "0 14px 34px -12px rgb(37 52 214 / 0.22)",
        glow: "0 8px 24px -6px rgb(47 68 242 / 0.45)",
        "inner-hl": "inset 0 1px 0 0 rgb(255 255 255 / 0.18)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #2f44f2 0%, #4560ff 45%, #0eaeb3 100%)",
        "brand-gradient-soft": "linear-gradient(135deg, #eef2ff 0%, #ebfdfc 100%)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-right": {
          "0%": { opacity: "0", transform: "translateX(24px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.35s ease-out both",
        "slide-in-right": "slide-in-right 0.3s ease-out both",
      },
    },
  },
  plugins: [],
};
