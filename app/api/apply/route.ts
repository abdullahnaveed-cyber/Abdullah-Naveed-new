import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb, firebaseConfigured } from "@/lib/firebase-admin";
import { getCourse } from "@/lib/content";
import { getPage } from "@/lib/pages";
import { enrollmentOpen } from "@/lib/enrollment";
import { consumeQuota } from "@/lib/request-security";
import { uploadBookFile, booksStorageConfigured } from "@/lib/books-storage";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Admission form (Saylani-IT-style structure, own design): multi-section
// application saved to admin Leads with a reference number. Optional photo
// goes to the same private Supabase bucket as books/resources; only its
// storage path is saved on the lead (never a public URL).
const s = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);

export async function POST(req: Request) {
  const quota = await consumeQuota("contact", req);
  if (!quota.allowed) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: quota.status });
  let fd: FormData;
  try { fd = await req.formData(); } catch { return NextResponse.json({ error: "Please check the form." }, { status: 400 }); }
  if (s(fd, "website")) return NextResponse.json({ ok: true, reference: "" }); // honeypot
  const courseSlug = s(fd, "courseSlug", 120);
  const name = s(fd, "name", 80), email = s(fd, "email", 120), phone = s(fd, "phone", 32);
  if (!/^[a-z0-9-]{1,120}$/.test(courseSlug)) return NextResponse.json({ error: "Please select a course." }, { status: 400 });
  if (name.length < 2) return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  const digits = phone.replace(/\D/g, "");
  if (!/^[+\d\s()-]+$/.test(phone) || digits.length < 7 || digits.length > 15)
    return NextResponse.json({ error: "Please enter a valid WhatsApp number." }, { status: 400 });
  if (s(fd, "declaration") !== "yes") return NextResponse.json({ error: "Please accept the declaration." }, { status: 400 });
  const course = await getCourse(courseSlug);
  if (!course) return NextResponse.json({ error: "That course is no longer available." }, { status: 400 });
  if (!enrollmentOpen(course, await getPage("training")))
    return NextResponse.json({ error: "Admissions for this course are currently closed. Please contact us for future availability." }, { status: 409 });
  if (!firebaseConfigured) return NextResponse.json({ error: "Applications are not available yet. Please try again later." }, { status: 503 });

  const reference = `AN-${new Date().getFullYear()}-${randomBytes(3).toString("hex").toUpperCase()}`;
  let photoPath = "";
  const photo = fd.get("photo");
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > 3 * 1024 * 1024) return NextResponse.json({ error: "Photo must be under 3 MB." }, { status: 400 });
    if (!/^image\/(jpeg|png|webp)$/.test(photo.type)) return NextResponse.json({ error: "Photo must be a JPG, PNG or WebP image." }, { status: 400 });
    if (booksStorageConfigured) {
      try {
        const ext = photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg";
        photoPath = await uploadBookFile(`applications/${reference}/photo.${ext}`, Buffer.from(await photo.arrayBuffer()), photo.type);
      } catch { photoPath = ""; }
    }
  }
  const details = {
    fatherName: s(fd, "fatherName", 80), cnic: s(fd, "cnic", 20), city: s(fd, "city", 60),
    address: s(fd, "address", 300), qualification: s(fd, "qualification", 80),
    institute: s(fd, "institute", 120), level: s(fd, "level", 40),
    mode: s(fd, "mode", 30), timing: s(fd, "timing", 60), message: s(fd, "message", 1000),
  };
  try {
    await adminDb().collection("leads").add({
      source: "course", intent: "enrollment", topic: "Apply", name, email, phone,
      city: details.city, level: details.level, message: details.message,
      courseSlug: course.slug, courseTitle: course.title,
      ...(course.nextBatch ? { nextBatch: course.nextBatch } : {}),
      applicationRef: reference, application: details, ...(photoPath ? { photoPath } : {}),
      whatsappAlertStatus: "pending", status: "new", createdAt: FieldValue.serverTimestamp(),
    });
  } catch {
    return NextResponse.json({ error: "Couldn't save your application. Please try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, reference, courseTitle: course.title });
}
