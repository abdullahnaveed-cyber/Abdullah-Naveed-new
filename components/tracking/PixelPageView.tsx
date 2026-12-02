"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// The Meta Pixel counts the first page load by itself. Moving between pages inside the site
// does not reload the browser, so report those moves here.
export function PixelPageView() {
  const pathname = usePathname();
  const previous = useRef(pathname);
  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    const w = window as unknown as { fbq?: (...args: unknown[]) => void };
    if (w.fbq && pathname) w.fbq("track", "PageView");
  }, [pathname]);
  return null;
}
