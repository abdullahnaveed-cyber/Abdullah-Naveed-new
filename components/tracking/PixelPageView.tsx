"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// The Meta Pixel counts the first page load by itself. Moving between pages inside the site
// does not reload the browser, so report those moves here.
export function PixelPageView() {
  const pathname = usePathname();
  useEffect(() => {
    const w = window as unknown as { fbq?: (...args: unknown[]) => void };
    if (w.fbq && pathname) w.fbq("track", "PageView");
  }, [pathname]);
  return null;
}
