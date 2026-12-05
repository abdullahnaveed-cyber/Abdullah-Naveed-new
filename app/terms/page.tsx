import { buildPageMetadata } from "@/lib/page-seo";
import { getSettings } from "@/lib/settings";
import { PageHero } from "@/components/layout/PageParts";
import { LegalText } from "@/components/legal/LegalText";
import { getDynamicPage } from "@/lib/dynamic-page-store";
import { dynamicMetadata } from "@/lib/dynamic-page-seo";
import { PageBody } from "@/components/page-studio/PageBody";
export const dynamic = "force-dynamic";
export async function generateMetadata() { const page=await getDynamicPage("terms"); return page ? dynamicMetadata(page) : buildPageMetadata("terms"); }
export default async function TermsPage() {
  const page=await getDynamicPage("terms");
  if(page)return <PageBody page={page}/>;
  const cfg = await getSettings();
  return <><PageHero title="Terms of use" answer="By using this site you agree to these terms." /><article className="prose-lite mx-auto max-w-3xl px-5 pb-20 md:px-8"><LegalText text={cfg.termsText} /></article></>;
}
