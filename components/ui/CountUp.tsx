"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Props = { value: string; duration?: number };

// "2,000+" -> prefix "", number 2000, suffix "+"
function parse(value: string) {
  const m = value.match(/^(\D*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const [, prefix, num, suffix] = m;
  const target = Number(num.replace(/,/g, ""));
  if (!Number.isFinite(target)) return null;
  return {
    prefix,
    suffix,
    target,
    decimals: (num.split(".")[1] ?? "").length,
    grouped: num.includes(","),
  };
}

export function CountUp({ value, duration = 1800 }: Props) {
  const parsed = useMemo(() => parse(value), [value]);
  const ref = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState<number | null>(null);

  useEffect(() => {
    if (!parsed || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let started = false;

    const run = () => {
      const start = performance.now();
      setCurrent(0);
      const tick = (now: number) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3); // ease-out
        setCurrent(p < 1 ? parsed.target * eased : parsed.target);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          io.disconnect();
          run();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(ref.current);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [parsed, duration]);

  // Animation shuru hone se pehle ya agar value numeric nahi, to original text dikhayein
  if (!parsed || current === null) {
    return <span ref={ref}>{value}</span>;
  }

  const n = parsed.decimals ? current.toFixed(parsed.decimals) : String(Math.round(current));
  const text = parsed.grouped
    ? Number(n).toLocaleString("en-US", {
        minimumFractionDigits: parsed.decimals,
        maximumFractionDigits: parsed.decimals,
      })
    : n;

  return <span ref={ref} className="tabular-nums">{parsed.prefix + text + parsed.suffix}</span>;
}
