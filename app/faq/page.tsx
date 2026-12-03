import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Faq } from "@/components/sections/Faq";
import { getAdmin } from "@/lib/admin-auth";
import { getSeoFaqs } from "@/lib/content";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Private FAQ preview",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noarchive: true } },
};

export default async function FaqPage() {
  // Authorization must precede all private FAQ reads. Never rely on navigation visibility.
  if (!(await getAdmin())) notFound();
  const [cfg, faqItems] = await Promise.all([getSettings(), getSeoFaqs()]);
  return (
    <div className="pt-24">
      <div className="mx-auto max-w-7xl px-5 pt-4 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-page p-4 text-sm">
          <div><strong>Private admin preview</strong><p className="mt-1 text-muted">{faqItems.length} saved questions · Not accessible to the public or indexed by search engines.</p></div>
          <Link href="/admin/content/seoFaqs" className="font-semibold underline">Manage FAQs</Link>
        </div>
      </div>
      <Faq
        items={faqItems}
        headingLevel={1}
        labels={{ heading: cfg.faqHeading, subheading: cfg.faqSubheading, cta: cfg.faqCta }}
      />
    </div>
  );
}
