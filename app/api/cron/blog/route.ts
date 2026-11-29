import { NextResponse } from "next/server";
import { runBlogAgent } from "@/lib/blog-agent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

// Called daily by Vercel Cron (see vercel.json). Vercel sends CRON_SECRET as a Bearer token.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    return NextResponse.json(await runBlogAgent());
  } catch (err) {
    console.error("blog agent failed", err);
    return NextResponse.json({ error: "Blog agent failed. Check the Vercel logs." }, { status: 500 });
  }
}
