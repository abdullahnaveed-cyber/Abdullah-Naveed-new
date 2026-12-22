import { NextResponse } from "next/server";
import { BOOKS_SESSION_COOKIE } from "@/lib/books";
export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(BOOKS_SESSION_COOKIE);
  return res;
}
