"use client";
import { useEffect, useState } from "react";
import { Tracking } from "./Tracking";

const KEY = "analytics-consent";

// Loads Tag Manager, GA4 and the Meta Pixel only after the visitor accepts the cookie notice.
export function ConsentTracking({ gtmId, ga4Id, metaPixelId }: { gtmId: string; ga4Id: string; metaPixelId: string }) {
  const [granted, setGranted] = useState(false);
  useEffect(() => {
    const check = () => {
      try { setGranted(localStorage.getItem(KEY) === "granted"); } catch { setGranted(false); }
    };
    check();
    window.addEventListener("consent-change", check);
    return () => window.removeEventListener("consent-change", check);
  }, []);
  if (!granted) return null;
  return <Tracking gtmId={gtmId} ga4Id={ga4Id} metaPixelId={metaPixelId} />;
}
