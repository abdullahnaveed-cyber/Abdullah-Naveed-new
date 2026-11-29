// Theme options. Font choices map to fonts loaded in app/layout.tsx.
export const FONT_OPTIONS = [
  { value: "instrument", label: "Instrument Sans (default)" },
  { value: "inter", label: "Inter" },
  { value: "poppins", label: "Poppins" },
  { value: "dm", label: "DM Sans" },
] as const;

export type ThemeColors = { colorBrand: string; colorBrandDark: string; colorNavy: string; colorInk: string; colorPage: string };

// "#3f8f8a" -> "63 143 138" (the format the Tailwind colour classes expect)
function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

// Mixes a colour toward white, so the glow gets a lighter tone of the same gold.
function lighten(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (v: number) => Math.round(v + (255 - v) * amount);
  const r = mix((n >> 16) & 255), g = mix((n >> 8) & 255), b = mix(n & 255);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

export function themeCss(c: ThemeColors) {
  return `:root{--brand:${c.colorBrand};--brand-rgb:${rgb(c.colorBrand)};--brand-dark:${c.colorBrandDark};--brand-dark-rgb:${rgb(c.colorBrandDark)};--navy:${c.colorNavy};--ink:${c.colorInk};--ink-rgb:${rgb(c.colorInk)};--page:${c.colorPage};--page-rgb:${rgb(c.colorPage)};--glow-orange:${c.colorBrand};--glow-pink:${lighten(c.colorBrand, 0.35)};--hero-bg:${c.colorPage};}`;
}
