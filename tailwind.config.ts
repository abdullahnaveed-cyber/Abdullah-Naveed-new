import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        page: "rgb(var(--page-rgb) / <alpha-value>)",
        card: "var(--card)",
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        muted: "var(--muted)",
        line: "var(--line)",
        brand: { DEFAULT: "rgb(var(--brand-rgb) / <alpha-value>)", dark: "rgb(var(--brand-dark-rgb) / <alpha-value>)" },
        navy: "var(--navy)",
        glow: { orange: "var(--glow-orange)", pink: "var(--glow-pink)" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        pixel: ["var(--font-pixel)", "monospace"],
      },
      borderRadius: { card: "20px", panel: "28px" },
      spacing: { 18: "4.5rem", 22: "5.5rem" },
    },
  },
  plugins: [],
};
export default config;
