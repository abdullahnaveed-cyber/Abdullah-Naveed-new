import { createHash } from "crypto";
import { adminDb, firebaseConfigured } from "@/lib/firebase-admin";
import { INLINE_IMAGE_FIELDS } from "@/lib/inline-image";
export const runtime = "nodejs";
// Public pictures only (testimonial avatars, work covers, logos, service
// images) — allowlisted collection+field, long cache + ETag revalidation.
export async function GET(req: Request, { params }: { params: Promise<{ collection: string; id: string }> }) {
  const { collection, id } = await params;
  const field = new URL(req.url).searchParams.get("f") ?? "";
  if (!firebaseConfigured || !INLINE_IMAGE_FIELDS[collection]?.includes(field) || !/^[A-Za-z0-9_-]{1,80}$/.test(id))
    return new Response("Not found", { status: 404 });
  try {
    const snap = await adminDb().collection(collection).doc(id).get();
    const m = /^data:(image\/(?:png|jpeg|webp|gif));base64,(.+)$/.exec(String(snap.data()?.[field] ?? ""));
    if (!m) return new Response("Not found", { status: 404 });
    const bytes = Buffer.from(m[2], "base64");
    const etag = `"${createHash("sha1").update(bytes).digest("hex").slice(0, 16)}"`;
    const headers = { "Content-Type": m[1], "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800", ETag: etag, "X-Content-Type-Options": "nosniff" };
    if (req.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
    return new Response(new Uint8Array(bytes), { headers });
  } catch { return new Response("Not found", { status: 404 }); }
}
