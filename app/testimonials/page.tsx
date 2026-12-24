import Link from 'next/link';
import type { Metadata } from 'next';
import { Quote } from '@/components/icons/FilledIcons';
import { TestimonialSubmissionForm } from '@/components/testimonials/TestimonialSubmissionForm';
import { notFound } from 'next/navigation';
import { isPageOff } from '@/lib/page-visibility';
import { buildPageMetadata } from '@/lib/page-seo';
import { getSettings } from '@/lib/settings';
export async function generateMetadata(): Promise<Metadata> { const m = await buildPageMetadata('testimonials'); return { ...m, robots: { index: false, follow: true } }; }
export default async function TestimonialSubmissionPage() {
  if (await isPageOff("testimonials")) notFound();
  const cfg = await getSettings();
  return <section className="bg-page py-12 text-ink md:py-20"><div className="mx-auto max-w-6xl px-5 md:px-8"><Link href="/" className="text-sm font-medium text-brand-dark">← Back to home</Link><div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:gap-14"><div className="min-w-0"><span className="inline-grid h-14 w-14 place-items-center rounded-2xl bg-brand/15 text-brand-dark"><Quote size={27}/></span><p className="mt-6 text-xs font-semibold uppercase tracking-widest text-brand-dark">{cfg.testimonialsEyebrow}</p><h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">{cfg.testimonialsTitle}</h1><p className="mt-5 text-base leading-relaxed text-muted">{cfg.testimonialsIntro}</p><div className="mt-8 rounded-card border border-ink/10 bg-card p-5"><h2 className="font-semibold">What happens next?</h2><ol className="mt-4 space-y-3 text-sm leading-relaxed text-muted"><li>01 · Submit your rating and testimonial.</li><li>02 · Your feedback is reviewed privately.</li><li>03 · Approved feedback may appear on the website.</li><li><Link href="/testimonials/preferences" className="underline">Verify or withdraw previously submitted feedback.</Link></li></ol></div></div><TestimonialSubmissionForm/></div></div></section>;
}
