import { NextResponse } from "next/server";
import { adminDb, firebaseConfigured } from "@/lib/firebase-admin";
import { getBook, PAYMENT_ACCOUNTS } from "@/lib/books";
import { consumeQuota } from "@/lib/request-security";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  if (!firebaseConfigured) return NextResponse.json({ error: "not configured" }, { status: 503 });
  const quota = await consumeQuota("book-payment", req);
  if (!quota.allowed) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: quota.status });
  const body = await req.json().catch(() => ({}));
  const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const bookId = clean(body.bookId, 80), name = clean(body.name, 120), contact = clean(body.contact, 60);
  const method = clean(body.method, 30), reference = clean(body.reference, 120), note = clean(body.note, 500);
  const book = await getBook(bookId);
  if (!book?.published || !name || !contact || !reference || ![...PAYMENT_ACCOUNTS.map((a) => a.method), "Card"].includes(method))
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  const dup = await adminDb().collection("bookPaymentRequests").where("reference", "==", reference).limit(1).get();
  if (!dup.empty) return NextResponse.json({ error: "This transaction ID has already been submitted. If this is a mistake, contact Abdullah Naveed on WhatsApp." }, { status: 409 });
  await adminDb().collection("bookPaymentRequests").add({
    bookId, bookTitle: book.title, name, contact, method, reference, note,
    status: "pending", createdAt: new Date().toISOString(),
  });
  return NextResponse.json({ ok: true });
}
