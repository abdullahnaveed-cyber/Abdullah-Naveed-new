"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
// Visible premium reveal with a hard fallback: content is never left hidden.
// SSR/no-JS renders fully visible; JS only animates elements near/below fold.
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"visible" | "pending" | "shown">("visible");
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    if (rect.bottom <= 0) return; // already passed: stay visible
    setState("pending");
    let io: IntersectionObserver | undefined;
    const show = () => { setState("shown"); io?.disconnect(); };
    const fallback = window.setTimeout(show, 1600);
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) show(); }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
      io.observe(el);
    } else show();
    return () => { window.clearTimeout(fallback); io?.disconnect(); };
  }, []);
  return (
    <div ref={ref} data-reveal={state} className={className}
      style={state === "visible" ? undefined : {
        opacity: state === "shown" ? 1 : 0,
        transform: state === "shown" ? "translateY(0)" : "translateY(26px)",
        transition: `opacity .7s cubic-bezier(.16,1,.3,1) ${delay}ms, transform .7s cubic-bezier(.16,1,.3,1) ${delay}ms`,
        willChange: state === "pending" ? "opacity, transform" : undefined,
      }}>
      {children}
    </div>
  );
}
