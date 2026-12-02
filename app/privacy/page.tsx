import { buildPageMetadata } from "@/lib/page-seo";
import { getSettings } from "@/lib/settings";
import { PageHero } from "@/components/layout/PageParts";
import { LegalText } from "@/components/legal/LegalText";

export async function generateMetadata() { return buildPageMetadata("privacy"); }

export const revalidate = 60;

export default async function PrivacyPage() {
  const cfg = await getSettings();
  return (
    <>
      <PageHero title="Privacy policy" answer="This page explains what information this site collects and how it is used." />
      <article className="prose-lite mx-auto max-w-3xl px-5 pb-20 md:px-8">
        <LegalText text={cfg.privacyText} />
      </article>
    </>
  );
}
