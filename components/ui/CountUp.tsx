"use client";
import { useEffect, useRef, useState } from "react";
// Count animation (user request 2026-12-23): animates when visible —
// including already-in-viewport on refresh — and always ends at the exact
// existing value. Reduced motion / no JS shows the real value immediately.
export function CountUp({ value, duration = 1400 }: { value: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const m = /^([^0-9]*)([0-9][0-9,]*)(.*)$/.exec(value.trim());
    if (!m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setDisplay(value); return; }
    const target = Number(m[2].replace(/,/g, ""));
    if (!Number.isFinite(target) || target <= 0) { setDisplay(value); return; }
    let raf = 0, started = false;
    const fmt = (n: number) => m[1] + Math.round(n).toLocaleString("en-US") + m[3];
    const run = () => {
      if (started) return; started = true;
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setDisplay(p >= 1 ? value : fmt(target * eased));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    // Already visible on load/refresh: animate now, do not wait for scroll.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) { run(); return () => cancelAnimationFrame(raf); }
    const io = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); run(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value, duration]);
  return <span ref={ref} className="tabular-nums" aria-label={value}><span aria-hidden="true">{display}</span></span>;
}
