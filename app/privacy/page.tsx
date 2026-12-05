import { buildPageMetadata } from "@/lib/page-seo";
import { getSettings } from "@/lib/settings";
import { PageHero } from "@/components/layout/PageParts";
import { LegalText } from "@/components/legal/LegalText";
import { getDynamicPage } from "@/lib/dynamic-page-store";
import { dynamicMetadata } from "@/lib/dynamic-page-seo";
import { PageBody } from "@/components/page-studio/PageBody";
export const dynamic = "force-dynamic";
export async function generateMetadata() { const page=await getDynamicPage("privacy"); return page ? dynamicMetadata(page) : buildPageMetadata("privacy"); }
export default async function PrivacyPage() {
  const page=await getDynamicPage("privacy");
  if(page)return <PageBody page={page}/>;
  const cfg = await getSettings();
  return <><PageHero title="Privacy policy" answer="This page explains what information this site collects and how it is used." /><article className="prose-lite mx-auto max-w-3xl px-5 pb-20 md:px-8"><LegalText text={cfg.privacyText} /></article></>;
}
