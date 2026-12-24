// Human-readable error page for preview/download routes opened directly
// (e.g. "Open preview in new tab"). Previously these returned bare JSON
// 404s, which visitors read as "Page not found". Browsers asking for HTML
// now get a clear English page with a way back; API callers still get JSON.
import { NextResponse } from "next/server";

const esc = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function previewError(
  req: Request,
  status: number,
  message: string,
  backHref: string,
  backLabel: string,
): NextResponse {
  const accept = req.headers.get("accept") ?? "";
  if (!accept.includes("text/html")) {
    return NextResponse.json({ error: message }, { status });
  }
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview unavailable — Abdullah Naveed</title></head>
<body style="font-family:system-ui,sans-serif;margin:0;display:grid;place-items:center;min-height:100svh;background:#faf7ef;color:#1a1d21">
<main style="max-width:32rem;padding:2rem;text-align:center">
<p style="font-size:.8rem;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#7a5c0f">Abdullah Naveed</p>
<h1 style="font-size:1.6rem;margin:.6rem 0">Preview unavailable</h1>
<p style="line-height:1.65;color:#444">${esc(message)}</p>
<p style="margin-top:1.4rem"><a href="${esc(backHref)}" style="display:inline-block;padding:.7rem 1.4rem;border-radius:999px;background:#cc991d;color:#2b2103;font-weight:700;text-decoration:none">${esc(backLabel)}</a></p>
</main></body></html>`;
  return new NextResponse(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store" },
  });
}
