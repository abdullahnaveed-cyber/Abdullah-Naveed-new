"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
// Bidirectional scroll reveal: animates in on every viewport entry, scrolling
// down AND up. SSR/no-JS renders fully visible; JS only hides elements that
// are outside the viewport, and re-hides them when they leave so the next
// entry replays. No fallback timer pre-reveals below-fold content.
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"visible" | "pending" | "shown">("visible");
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return; // stay visible
    let frame = 0;
    let primed = false;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          // Prime the pending state first (load/refresh in viewport), then
          // transition in on the next frames so the animation is visible.
          if (!primed) { primed = true; setState("pending"); }
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => requestAnimationFrame(() => setState("shown")));
        } else {
          primed = true;
          cancelAnimationFrame(frame);
          setState("pending");
        }
      }
    }, { threshold: 0, rootMargin: "0px 0px -6% 0px" });
    io.observe(el);
    return () => { cancelAnimationFrame(frame); io.disconnect(); };
  }, []);
  return (
    <div ref={ref} data-reveal={state} className={className}
      style={state === "visible" ? undefined : {
        opacity: state === "shown" ? 1 : 0,
        transform: state === "shown" ? "translateY(0) scale(1)" : "translateY(34px) scale(.985)",
        transition: state === "shown"
          ? `opacity .8s cubic-bezier(.16,1,.3,1) ${delay}ms, transform .8s cubic-bezier(.16,1,.3,1) ${delay}ms`
          : "none",
        willChange: state === "pending" ? "opacity, transform" : undefined,
      }}>
      {children}
    </div>
  );
}
