import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCvConfig } from "@/lib/cv-data";
export const metadata: Metadata = {title:"CV | Abdullah Naveed",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default async function CvPage(){
  const config=await getCvConfig();
  if(!config.publicEnabled)notFound();
  return <section className="mx-auto max-w-[1000px] px-5 pb-16 pt-32 md:px-8 md:pt-40">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-semibold md:text-3xl">Curriculum vitae</h1><p className="text-sm text-muted">Generated from my latest professional profile.</p></div><a href="/api/cv" className="rounded-full bg-brand px-6 py-3 text-sm font-medium text-white">Download CV (PDF)</a></div>
    <iframe src="/api/cv?inline=1" title="Current CV PDF" className="h-[75vh] min-h-[420px] w-full rounded-panel border border-line bg-white"/>
    <p className="mt-3 text-sm text-muted">If the preview is not supported by your browser, use the Download CV button to open the PDF.</p>
  </section>;
}
