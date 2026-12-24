import Link from 'next/link';
import {newsletterEnabled} from '@/lib/newsletter-store';
import NewsletterForm from './NewsletterForm';
import { notFound } from 'next/navigation';
import { isPageOff } from '@/lib/page-visibility';
import { buildPageMetadata } from '@/lib/page-seo';
import { getSettings } from '@/lib/settings';
export const dynamic='force-dynamic';
export async function generateMetadata(){ const m = await buildPageMetadata('newsletter'); return { ...m, robots: { index: false, follow: false } }; }
export default async function NewsletterPage(){if (await isPageOff("newsletter")) notFound();const cfg=await getSettings();return <section className="mx-auto max-w-xl px-6 pb-16 pt-32"><h1 className="mb-4 text-3xl font-semibold">{cfg.newsletterTitle}</h1><p className="mb-8 text-sm opacity-80">{cfg.newsletterIntro} <Link href="/privacy" className="underline">Privacy policy</Link>.</p><NewsletterForm enabled={newsletterEnabled()}/><p className="mt-6 text-sm opacity-80">Lost your unsubscribe code? <Link href="/contact" className="underline">Contact me</Link> for assistance.</p></section>;}
