import { getSettings } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Serves the browser-tab icon uploaded in Site settings. Without one, the default app/icon.svg is used.
export async function GET() {
  const cfg = await getSettings();
  const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(cfg.faviconImage);
  if (!m) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(Buffer.from(m[2], "base64")), {
    headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=3600" },
  });
}
