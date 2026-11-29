// Site-wide margin and padding controls (Site settings > Margins and padding).
// Nothing is emitted while every value is at its default, so the site looks exactly as before until a value is changed.
import type { Settings } from "./settings";

type Input = Pick<Settings, "pageWidth" | "sideSpaceMobile" | "sideSpaceDesktop" | "sectionScale" | "gapScale">;

function num(v: string, fallback: number, lo: number, hi: number) {
  const x = Number(v);
  return v.trim() !== "" && Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : fallback;
}

// Class name (CSS-escaped) and its normal size in rem.
const SECTION_PAD: [string, number][] = [["py-12", 3], ["py-16", 4], ["py-20", 5]];
const SECTION_PAD_MD: [string, number][] = [["md\\:py-14", 3.5], ["md\\:py-16", 4], ["md\\:py-20", 5], ["md\\:py-22", 5.5]];
const GAP: [string, number][] = [["mt-6", 1.5], ["mt-8", 2], ["mt-10", 2.5], ["mt-12", 3]];
const GAP_MD: [string, number][] = [["md\\:mt-16", 4]];

const r = (n: number) => `${Math.round(n * 1000) / 1000}rem`;

export function spacingCss(c: Input) {
  const width = num(c.pageWidth, 1280, 960, 1600);
  const mobile = num(c.sideSpaceMobile, 20, 8, 48);
  const desktop = num(c.sideSpaceDesktop, 32, 8, 120);
  const section = num(c.sectionScale, 100, 40, 200) / 100;
  const gap = num(c.gapScale, 100, 40, 200) / 100;

  const out: string[] = [];
  if (width !== 1280) out.push(`html .max-w-7xl{max-width:${width}px}`);
  if (mobile !== 20) out.push(`@media (max-width:767px){html .max-w-7xl.px-5{padding-left:${mobile}px;padding-right:${mobile}px}}`);
  if (desktop !== 32) out.push(`@media (min-width:768px){html .max-w-7xl.md\\:px-8{padding-left:${desktop}px;padding-right:${desktop}px}}`);

  const pad = ([cls, rem]: [string, number]) => `html .${cls}{padding-top:${r(rem * section)};padding-bottom:${r(rem * section)}}`;
  if (section !== 1) {
    out.push(...SECTION_PAD.map(pad));
    out.push(`@media (min-width:768px){${SECTION_PAD_MD.map(pad).join("")}}`);
  }
  const mt = ([cls, rem]: [string, number]) => `html .${cls}{margin-top:${r(rem * gap)}}`;
  if (gap !== 1) {
    out.push(...GAP.map(mt));
    out.push(`@media (min-width:768px){${GAP_MD.map(mt).join("")}}`);
  }
  return out.join("");
}
