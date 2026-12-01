import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb, coursesLd, faqLd } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { getBatches, getCourses, getFaqs } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { getPage } from "@/lib/pages";
import { PageHero, PageSection, CtaBand, CardGrid } from "@/components/layout/PageParts";
import { FaqList } from "@/components/sections/FaqList";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/button";

export const metadata = buildMetadata({ title: "Training & Courses", description: "Practical courses in Graphic Designing with AI, Digital Marketing, E-Commerce with AI and Video Animation, taught by Abdullah Naveed in Karachi.", path: "/training" });

export const revalidate = 60;

export default async function TrainingPage() {
  const [courses, batches, items, cfg, page] = await Promise.all([
    getCourses(), getBatches(), getFaqs("training"), getSettings(), getPage("training"),
  ]);
  if (page?.visible === false) notFound();

  return (
    <>
      <JsonLd data={coursesLd(courses)} />
      <JsonLd data={faqLd(items)} />
      <JsonLd data={breadcrumb([["Home", "/"], ["Training", "/training"]])} />
      <PageHero
        title={cfg.trainingTitle}
        answer={cfg.trainingIntro}
        cta={{ label: "Enroll now", href: "/contact?topic=enroll", id: "training-hero" }}
        editId="training"
      />
      <PageSection id="courses" title="Courses">
        <CardGrid cols={2} items={courses.map((c) => ({
          title: c.title,
          text: c.summary,
          image: c.image,
          badge: c.admissionOpen,
          list: c.topics,
          meta: c.duration ? `Duration: ${c.duration}` : undefined,
          cta: { label: "Learn more", href: "/contact?topic=enroll", id: `course-learn-${c.slug}` },
        }))} />
      </PageSection>
      <PageSection id="syllabus" title="Syllabus">
        <p className="mb-4 max-w-xl text-muted">Want to see what each course covers? Ask and I&rsquo;ll send the syllabus.</p>
        <Button href="/contact?topic=syllabus" data-cta="training-syllabus">Request the syllabus</Button>
      </PageSection>
      <PageSection id="batches" title="Batch information">
        {batches.length === 0 ? <EmptyState>Upcoming batch dates will be listed here. Message me to ask about the next batch.</EmptyState> : (
          <ul className="grid gap-4 md:grid-cols-3">
            {batches.map((b) => (
              <li key={b.course + b.start} className="rounded-card bg-card p-5"><p className="font-semibold">{b.course}</p><p className="text-sm text-muted">Starts {b.start}</p>{b.notes && <p className="mt-1 text-sm text-muted">{b.notes}</p>}</li>
            ))}
          </ul>
        )}
      </PageSection>
      <PageSection id="faq" title="Questions about training"><FaqList items={items} /></PageSection>
      <CtaBand title="Ready to start learning?" text="Send a short message and I'll reply with the next steps." cta={{ label: "Enroll now", href: "/contact?topic=enroll", id: "training-band" }} />
    </>
  );
}
