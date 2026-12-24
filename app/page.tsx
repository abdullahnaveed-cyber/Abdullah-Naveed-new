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
import { ServiceFinder } from "@/components/sections/ServiceFinder";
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
        </Fragment>
      ))}
    
      <PublicGeoSection pageKey="home" />
    </>
  );
}
