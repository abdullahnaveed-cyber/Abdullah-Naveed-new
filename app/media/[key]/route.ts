import { adminDb, firebaseConfigured } from "@/lib/firebase-admin";
import { isImageKey } from "@/lib/media";

export const runtime = "nodejs";

// Serves a picture uploaded in Site settings. The ?v= number in the link changes on every upload,
// so browsers and the CDN can keep each version for a year.
export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!firebaseConfigured || !isImageKey(key)) return new Response("Not found", { status: 404 });
  const snap = await adminDb().collection("media").doc(key).get();
  const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(String(snap.data()?.data ?? ""));
  if (!m) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(Buffer.from(m[2], "base64")), {
    headers: {
      "Content-Type": m[1],
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
