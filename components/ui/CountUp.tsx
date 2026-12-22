"use client";
// Audit 2026-12-21: the count-up animation displayed interim values
// (e.g. 29+ / 1,151+) that looked like wrong stats. Always show the real value.
export function CountUp({ value }: { value: string; duration?: number }) {
  return <span className="tabular-nums">{value}</span>;
}
