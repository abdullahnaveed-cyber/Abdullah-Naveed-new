import { NextResponse } from "next/server";
import { integrationLog } from "@/lib/integrations";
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
    const result=await runBlogAgent();
    await integrationLog("blog","scheduled run",result.status+(result.reason?": "+result.reason:""));
    return NextResponse.json(result);
  } catch (err) {
    console.error("blog agent failed");
    await integrationLog("blog","scheduled run","Failed");
    return NextResponse.json({ error: "Blog agent failed. Check the Vercel logs." }, { status: 500 });
  }
}
