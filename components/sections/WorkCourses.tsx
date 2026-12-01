"use client";
import type { WorkItem } from "@/data/work";
import type { Course } from "@/data/courses";
import type { Service } from "@/data/services";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/button";

const cardHover =
  "transition duration-300 hover:-translate-y-1 hover:bg-brand/25 motion-reduce:hover:translate-y-0";

export type WorkCoursesLabels = { work: string; courses: string; cta: string };

export function WorkCourses({
  courses,
  work,
  services = [],
  labels,
}: {
  courses: Course[];
  work: WorkItem[];
  services?: Service[];
  labels: WorkCoursesLabels;
}) {
  return (
    <>
      {/* Section 1: For businesses (work, or services if no work yet) */}
      <section id="work" aria-labelledby="work-heading" className="mx-auto max-w-7xl px-5 pb-0 pt-16 md:px-8 md:pb-0 md:pt-22">
        <h2 id="work-heading" className="text-3xl font-semibold tracking-tight md:text-4xl">{labels.work}</h2>
        <div className="mt-8">
          {work.length > 0 ? (
            <>
              <ul className="grid gap-4 md:grid-cols-3">
                {work.map((w) => (
                  <li key={w.title} className={`rounded-panel bg-card p-6 ${cardHover}`}>
                    {w.image && <img src={w.image} alt={w.title} className="mb-4 aspect-[4/3] w-full rounded-card object-cover" />}
                    <p className="text-sm text-muted">{w.client}</p>
                    <h3 className="mt-1 text-lg font-semibold tracking-tight">{w.title}</h3>
                    <p className="mt-2 text-sm text-muted">{w.summary}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-8"><Button href="/work-with-me" data-cta="home-work-all">View all work</Button></div>
            </>
          ) : services.length > 0 ? (
            <>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {services.map((s) => (
                  <li key={s.title} className={`rounded-panel bg-card p-6 ${cardHover}`}>
                    <h3 className="text-lg font-semibold leading-snug tracking-tight">{s.title}</h3>
                    <p className="mt-2 text-sm text-muted">{s.text}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/contact" data-cta="home-services">Book Free Call</Button>
                <Button href="/work-with-me" data-cta="home-work-all">View all work</Button>
              </div>
            </>
          ) : (
            <EmptyState>Selected projects are coming soon.</EmptyState>
          )}
        </div>
      </section>

      {/* Section 2: For students (courses) */}
      <section id="courses" aria-labelledby="courses-heading" className="mx-auto max-w-7xl px-5 pb-16 pt-10 md:px-8 md:pb-22 md:pt-12">
        <h2 id="courses-heading" className="text-3xl font-semibold tracking-tight md:text-4xl">{labels.courses}</h2>
        <div className="mt-8">
          {courses.length > 0 ? (
            <>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {courses.map((c) => (
                  <li key={c.slug}>
                    <a href="/training" data-cta={`course-${c.slug}`} className={`group relative flex h-full flex-col rounded-panel bg-card p-6 ${cardHover}`}>
                      {c.admissionOpen && (
                        <span className="absolute right-3 top-3 z-10 flex overflow-hidden rounded-full text-[10px] font-bold uppercase tracking-wide">
                          <span className="bg-[#1a1d21] px-2.5 py-1 text-white">Admission</span>
                          <span className="bg-brand px-2.5 py-1 text-[#1a1d21]">Open</span>
                        </span>
                      )}
                      {c.image && (
                        <div className="mb-4 aspect-[4/3] w-full overflow-hidden rounded-card">
                          <img src={c.image} alt={c.title} className="h-full w-full object-cover" />
                        </div>
                      )}
                      <h3 className="text-lg font-semibold leading-snug tracking-tight">{c.title}</h3>
                      <p className="mt-2 text-sm text-muted">{c.summary}</p>
                      {c.duration && (
                        <p className="mt-auto pt-4 text-xs font-medium uppercase tracking-wide text-muted">{c.duration}</p>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-8"><Button href="/training" data-cta="home-courses">{labels.cta}</Button></div>
            </>
          ) : (
            <EmptyState>Courses are coming soon.</EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
