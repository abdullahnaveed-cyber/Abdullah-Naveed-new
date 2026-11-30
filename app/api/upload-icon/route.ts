import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

const ALLOWED = ["image/svg+xml", "image/png"];
const MAX_BYTES = 200 * 1024;

export async function POST(req: Request) {
  // TODO: yahan admin login ka check lagayein (neeche note dekhein)

  const form = await req.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File nahi mili" }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type) || file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Sirf SVG/PNG, 200KB tak" }, { status: 400 });
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const blob = await put(`service-icons/${safeName}`, file, {
    access: "public",
    addRandomSuffix: true,
  });

  return NextResponse.json({ url: blob.url });
}
