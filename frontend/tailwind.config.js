/** @type {import('tailwindcss').Config} */
import defaultTheme from "tailwindcss/defaultTheme";

/**
 * EmployeeHub design system: "Ember & Aqua"
 * ------------------------------------------
 * Our own palette, derived from the EmployeeHub mark. Use ONLY these for UI chrome:
 *   brand: Ember (orange), primary actions, links, focus, selection
 *   aqua:  Aqua, the secondary accent (highlights, gradients, active indicators)
 *   ink:   cool neutrals, all text, borders and surfaces
 * Status colours (emerald / amber / red / violet) are kept for meaning only:
 * success, warning, danger, epics.
 *
 * `slate`, `gray` and `neutral` are aliased to `ink`, and `blue`, `indigo` and `sky` to `brand`,
 * so third-party snippets automatically stay on-brand.
 */
const brand = {
  50: "#fff5ed",
  100: "#ffe8d4",
  200: "#ffcca8",
  300: "#ffa970",
  400: "#ff8236",
  500: "#f06010",
  600: "#cc4309",
  700: "#a8360b",
  800: "#872d10",
  900: "#6e2711",
  950: "#3c1106",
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
        "card-hover": "0 14px 34px -12px rgb(168 54 11 / 0.22)",
        glow: "0 8px 24px -6px rgb(204 67 9 / 0.45)",
        "inner-hl": "inset 0 1px 0 0 rgb(255 255 255 / 0.18)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #cc4309 0%, #f06010 50%, #ff9a3c 100%)",
        "brand-gradient-soft": "linear-gradient(135deg, #fff5ed 0%, #ebfdfc 100%)",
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
