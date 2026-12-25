import { getPublicEntity } from "@/lib/public-entity";
import { PublicGeoSection } from "@/components/seo/PublicGeoSection";
import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { buildPageMetadata } from "@/lib/page-seo";
import { Hero } from "@/components/sections/Hero";
import { PathSelector } from "@/components/sections/PathSelector";
import { About } from "@/components/sections/About";
import { ProofStrip } from "@/components/sections/ProofStrip";
import { Problems } from "@/components/sections/Problems";
import { Method } from "@/components/sections/Method";
import { WorkCourses } from "@/components/sections/WorkCourses";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { ServiceFinder } from "@/components/sections/ServiceFinder";
import Link from "next/link";
import Testimonials from "@/components/sections/Testimonials";
import { GuideCta } from "@/components/sections/GuideCta";
import { Faq } from "@/components/sections/Faq";
import { JsonLd } from "@/components/JsonLd";
import { faqLd, siteGraphFromSettings } from "@/lib/jsonld";
import { getAudienceTestimonials, getCourses, getFaqs, getProblems, getServices, getWork } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { getHomeLayout, type SectionKey } from "@/lib/home-layout";
import { InsightsPreview } from "@/components/sections/InsightsPreview";
import { ActivitiesPreview } from "@/components/activities/ActivitiesPreview";
import { buildProblemItems } from "@/lib/problems";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("home");
}

export const revalidate = 60;

export default async function Home() {
  const [courses, work, testimonials, cfg, faqItems, layout, problemItems, services, entity] = await Promise.all([
    getCourses(), getWork(), getAudienceTestimonials(), getSettings(), getFaqs("home"), getHomeLayout(), getProblems(), getServices("workWithMe"), getPublicEntity(),
  ]);

  const sections: Record<SectionKey, ReactNode> = {
    hero: <Hero />,
    path: <PathSelector />,
    about: <About />,
    proof: <ProofStrip />,
    problems: (
      <Problems
        items={buildProblemItems(problemItems, cfg)}
        labels={{
          heading: cfg.problemsHeading,
          tabBusiness: cfg.problemsTabBusiness,
          tabStudents: cfg.problemsTabStudents,
          ctaBusiness: cfg.problemsCtaBusiness,
          ctaStudents: cfg.problemsCtaStudents,
        }}
      />
    ),
    method: <Method />,
    work: <WorkCourses courses={courses.map(({ slug, title, summary, duration, image, admissionOpen, iconMode, iconName, iconUrl }) => ({ slug, title, summary, duration, image, admissionOpen, iconMode, iconName, iconUrl }))} work={work} services={services}
    labels={{ work: cfg.workHeading, courses: cfg.coursesHeading, cta: cfg.coursesCta }} 
    />,
    activities: <ActivitiesPreview />,
    testimonials: <Testimonials items={[
  ...testimonials.client.map((t, i) => ({ ...t, id: `client-${i}`, kind: "client" as const })),
  ...testimonials.student.map((t, i) => ({ ...t, id: `student-${i}`, kind: "student" as const })),
]} />,
    insights: <InsightsPreview />,
    guide: <GuideCta />,
    faq: (
      <Faq
        items={faqItems}
        labels={{ heading: cfg.faqHeading, subheading: cfg.faqSubheading, cta: cfg.faqCta }}
      />
    ),
  };

  return (
    <>
      <JsonLd data={siteGraphFromSettings(cfg, entity)} />
      {layout.some(s => s.key === "faq" && s.visible) && faqItems.length > 0 && <JsonLd data={faqLd(faqItems)} />}
      {layout.filter((s) => s.visible).map((s) => (
        <Fragment key={s.key}>
          {(s.key === "hero" || s.key === "testimonials") ? sections[s.key] : (
            <Reveal>{sections[s.key]}</Reveal>
          )}
          {s.key === "path" && (
            <Reveal>
              <div className="py-10 md:py-14">
                <ServiceFinder
                  services={services.map(({ title, text, detailPath }) => ({ title, text, detailPath }))}
                  whatsapp={cfg.whatsapp}
                />
              </div>
            </Reveal>
          )}
          {s.key === "path" && services.length > 0 && (
            <Reveal>
              <section aria-labelledby="home-services" className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
                <p className="text-xs font-bold uppercase tracking-[.14em] text-brand-dark">Services</p>
                <h2 id="home-services" className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">How I can help your business</h2>
                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {(services.some((x) => x.featuredOnHome) ? services.filter((x) => x.featuredOnHome) : services).slice(0, 4).map((x) => (
                    <article key={x.title} data-public-card className="group flex h-full flex-col rounded-3xl border border-line bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                      <span data-icon-badge="true" className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-brand/15 text-brand-dark transition duration-300 group-hover:-translate-y-0.5 group-hover:bg-brand group-hover:text-[#171717] motion-reduce:transition-none"><SmartIcon title={x.title} secondary={x.text} context="service" fields={x} legacyUrl={x.icon} size={26} /></span>
                      <h3 className="text-lg font-bold tracking-tight">{x.title}</h3>
                      {x.text && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{x.text}</p>}
                      <Link href={x.detailPath || "/work-with-me"} className="mt-auto inline-flex min-h-11 items-center pt-4 text-sm font-bold text-brand-dark underline underline-offset-4">View service</Link>
                    </article>
                  ))}
                </div>
                <Link href="/work-with-me" className="mt-7 inline-flex min-h-12 items-center rounded-full bg-brand px-6 py-3 text-sm font-bold text-[#171717] transition hover:-translate-y-0.5 hover:bg-brand-dark hover:text-white">View all services</Link>
              </section>
            </Reveal>
          )}
        </Fragment>
      ))}
    
      <PublicGeoSection pageKey="home" />
    </>
  );
}
