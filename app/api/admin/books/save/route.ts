import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { slugify } from "@/lib/slug";
export const dynamic = "force-dynamic";

// Book metadata save (JSON, no files). Files upload separately in chunks
// (components/admin/chunkedUpload.ts) so an 8 MB PDF never travels inside
// a Server Action / single request body — that was the "Something went
// wrong" crash on Save book. All failures return specific JSON errors.
export async function POST(req: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "admin only" }, { status: 401 });
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Form data was not received. Refresh the page and try again." }, { status: 400 });
  const str = (k: string, max = 5000) => String(body[k] ?? "").trim().slice(0, max);
  const title = str("title", 300);
  if (!title) return NextResponse.json({ error: "The book Title is required." }, { status: 400 });
  const rawId = str("id", 80);
  if (rawId && !/^[A-Za-z0-9_-]{1,80}$/.test(rawId))
    return NextResponse.json({ error: "Invalid book selection. Refresh the page and try again." }, { status: 400 });
  const price = Number(body.pricePkr);
  const id = rawId || adminDb().collection("books").doc().id;
  try {
    await adminDb().collection("books").doc(id).set({
      title,
      slug: slugify(str("slug", 120) || title),
      seoTitle: str("seoTitle", 300), seoDescription: str("seoDescription", 300),
      ogImage: /^https?:\/\//.test(str("ogImage", 1000)) ? str("ogImage", 1000) : "",
      description: str("description"),
      isFree: body.isFree === true,
      pricePkr: Number.isFinite(price) && price > 0 ? price : null,
      previewPages: Math.max(1, Math.min(50, Number(body.previewPages) || 5)),
      previewText: str("previewText", 20000),
      published: body.published === true,
      order: Number(body.order) || 0,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  } catch (e) {
    return NextResponse.json({ error: `The book could not be saved: ${e instanceof Error ? e.message.slice(0, 200) : "database error"}. Please try again.` }, { status: 502 });
  }
  return NextResponse.json({ ok: true, id });
}
