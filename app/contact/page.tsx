import { SmartIcon } from "@/components/icons/SmartIcon";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { getSettings } from "@/lib/settings";
import { getPage } from "@/lib/pages";
import { PageHero } from "@/components/layout/PageParts";
import { ContactForm } from "@/components/forms/ContactForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/button";

export const metadata = buildMetadata({
  title: "Contact",
  description:
    "Send a message to Abdullah Naveed or book a free call about consulting, training or hiring.",
  path: "/contact",
});

export const revalidate = 60;

const topicMap: Record<string, string> = {
  consulting: "Consulting",
  enroll: "Training",
  syllabus: "Training",
  training: "Training",
  hiring: "Hiring",
  "event-invitation": "Event Invitation",
  "start-a-project": "Start a Project",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string | string[] }>;
}) {
  const raw = (await searchParams).topic;
  const topicKey = (Array.isArray(raw) ? raw[0] : raw) ?? "";
  const defaultTopic = topicMap[topicKey] ?? "Consulting";

  const cal = process.env.NEXT_PUBLIC_CAL_URL;
  const mapEmbed = process.env.NEXT_PUBLIC_MAP_EMBED_URL;

  const [cfg, page] = await Promise.all([getSettings(), getPage("contact")]);
  if (page?.visible === false) notFound();

  const whatsappHref = cfg.whatsapp;

  return (
    <>
      <JsonLd data={breadcrumb([["Home", "/"], ["Contact", "/contact"]])} />

      <PageHero
        title="Let's talk"
        answer="Send a message and I'll reply by email, or book a free call using the calendar below."
        editId="contact"
      />

      <section className="mx-auto max-w-7xl px-5 pb-16 md:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
          <div className="min-w-0">
            <ContactForm defaultTopic={defaultTopic} />
          </div>

          <aside className="min-w-0 space-y-8">
            <section aria-labelledby="book" className="space-y-3">
              <h2 id="book" className="text-xl font-semibold tracking-tight">
                <SmartIcon title="Phone call" context="contact" className="mr-2 align-middle text-brand" size={21}/>Book a free call
              </h2>
              {cal ? (
                <iframe
                  src={cal}
                  title="Book a call"
                  loading="lazy"
                  className="h-[480px] w-full rounded-panel border border-line bg-white sm:h-[560px]"
                />
              ) : (
                <EmptyState>
                  Prefer a call? Send a message here and I will arrange a time.
                </EmptyState>
              )}
            </section>

            <section aria-labelledby="location" className="space-y-3">
              <h2 id="location" className="text-xl font-semibold tracking-tight">
                <SmartIcon title="Location" context="contact" className="mr-2 align-middle text-brand" size={21}/>Find us
              </h2>
              {mapEmbed ? (
                <div className="aspect-[4/3] w-full overflow-hidden rounded-panel border border-line sm:aspect-video">
                  <iframe
                    src={mapEmbed}
                    title="Office location on Google Maps"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              ) : (
                <EmptyState>Map will appear here once the location is added.</EmptyState>
              )}
            </section>
          </aside>
        </div>
      </section>
    </>
  );
}