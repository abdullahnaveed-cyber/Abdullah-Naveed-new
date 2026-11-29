"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import { Button } from "@/components/ui/button";

const KEY = "analytics-consent"; // "granted" | "denied"
const CLARITY = process.env.NEXT_PUBLIC_CLARITY_ID;

export function CookieNotice({ trackingOn = false }: { trackingOn?: boolean }) {
  const [choice, setChoice] = useState<"granted" | "denied" | null | undefined>(undefined);

  useEffect(() => {
    try {
      setChoice((localStorage.getItem(KEY) as "granted" | "denied" | null) ?? null);
    } catch {
      setChoice(null);
    }
  }, []);

  const save = (v: "granted" | "denied") => {
    try { localStorage.setItem(KEY, v); } catch {}
    window.dispatchEvent(new Event("consent-change"));
    setChoice(v);
  };

  return (
    <>
      {/* Clarity loads only after the visitor accepts. GA, Tag Manager and Pixel load in ConsentTracking. */}
      {choice === "granted" && CLARITY && (
        <Script id="clarity" strategy="afterInteractive">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY}");`}</Script>
      )}
      {choice === null && (CLARITY || trackingOn) && (
        <div role="dialog" aria-label="Cookie notice" className="fixed inset-x-4 bottom-4 z-[60] mx-auto max-w-xl rounded-card bg-white p-5 shadow-xl">
          <p className="text-sm text-muted">
            I use analytics cookies to see which pages help visitors. They only load if you accept.
          </p>
          <div className="mt-4 flex gap-2">
            <Button onClick={() => save("granted")} data-cta="cookie-accept">Accept</Button>
            <Button variant="ghost" onClick={() => save("denied")} data-cta="cookie-decline" className="border border-line">Decline</Button>
          </div>
        </div>
      )}
    </>
  );
}
