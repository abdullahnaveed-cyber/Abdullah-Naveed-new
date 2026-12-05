import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { integrationLog } from "@/lib/integrations";
import { runBlogAgent } from "@/lib/blog-agent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

// Called daily by Vercel Cron (see vercel.json). Vercel sends CRON_SECRET as a Bearer token.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const actual=Buffer.from(req.headers.get("authorization")??""), expected=Buffer.from(`Bearer ${secret??""}`);
  if (!secret || actual.length!==expected.length || !timingSafeEqual(actual,expected)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (process.env.APP_ENV === "staging" || process.env.VERCEL_ENV === "preview" || process.env.SCHEDULED_JOBS_DISABLED === "true") return NextResponse.json({state:"disabled"});
  try {
    const result=await runBlogAgent();
    await integrationLog("blog","scheduled run",result.status+(result.reason?": "+result.reason:""));
    return NextResponse.json(result);
  } catch (err) {
    console.error("blog agent failed");
    await integrationLog("blog","scheduled run","Failed");
    return NextResponse.json({ error: "Blog agent failed. Check the server logs." }, { status: 500 });
  }
}
