import { buildPageMetadata } from "@/lib/page-seo";
import { getSettings } from "@/lib/settings";
import { PageHero } from "@/components/layout/PageParts";
import { LegalText } from "@/components/legal/LegalText";

export async function generateMetadata() { return buildPageMetadata("terms"); }

export const revalidate = 60;

export default async function TermsPage() {
  const cfg = await getSettings();
  return (
    <>
      <PageHero title="Terms of use" answer="By using this site you agree to these terms." />
      <article className="prose-lite mx-auto max-w-3xl px-5 pb-20 md:px-8">
        <LegalText text={cfg.termsText} />
      </article>
    </>
  );
}
