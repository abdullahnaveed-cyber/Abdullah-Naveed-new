import { SiteText } from "@/components/edit/SiteText";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCvConfig } from "@/lib/cv-data";
import { buildPageMetadata } from "@/lib/page-seo";
export async function generateMetadata(): Promise<Metadata> {return buildPageMetadata("cv");}
export const dynamic="force-dynamic";
export default async function CvPage(){
  const config=await getCvConfig();
  if(!config.publicEnabled)notFound();
  return <section className="mx-auto max-w-[1000px] px-5 pb-16 pt-32 md:px-8 md:pt-40">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-semibold md:text-3xl"><SiteText name="copy_cv_hero_and_navigation_curriculum_vitae" /></h1><p className="text-sm text-muted"><SiteText name="copy_cv_hero_and_navigation_generated_from_my_latest_professional_profile" /></p></div><a href="/api/cv" className="inline-flex min-h-11 items-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-ink"><SiteText name="copy_cv_hero_and_navigation_download_cv_pdf" /></a></div>
    <iframe src="/api/cv?inline=1" title="Current CV PDF" className="h-[75vh] min-h-[420px] w-full rounded-panel border border-line bg-white"/>
    <p className="mt-3 text-sm text-muted"><SiteText name="copy_cv_hero_and_navigation_if_the_preview_is_not_supported_by_your_browser_use_th" /></p>
  </section>;
}
