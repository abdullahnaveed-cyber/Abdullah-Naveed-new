import Link from "next/link";
import { SiteText } from "@/components/edit/SiteText";
import { SmartIcon } from "@/components/icons/SmartIcon";
import type { WorkItem } from "@/data/work";
import type { CourseCardData } from "@/components/training/CourseCard";
import { CourseCards } from "@/components/sections/CourseCards";
import type { Service } from "@/data/services";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { WorkCards } from "./WorkCards";
import { CourseFinder } from "@/components/training/CourseFinder";
import { homeWork } from "@/lib/home-content";

const cardHover =
  "transition duration-300 hover:-translate-y-1 hover:bg-brand/25 motion-reduce:hover:translate-y-0";

export type WorkCoursesLabels = { work: string; courses: string; cta: string };

export function WorkCourses({
  courses,
  work,
  services = [],
  labels,
}: {
  courses: CourseCardData[];
  work: WorkItem[];
  services?: Service[];
  labels: WorkCoursesLabels;
}) {
  const projects = homeWork(work);
  const openCourses = courses.filter((c) => c.admissionOpen === true);
  const homeCourses = (openCourses.length ? openCourses : courses).slice(0, 4);
  return (
    <>
      {/* Section 1: For businesses (work, or services if no work yet) */}
      <section id="work" aria-labelledby="work-heading" className="mx-auto max-w-7xl px-5 pb-0 pt-12 md:px-8 md:pb-0 md:pt-16">
        <h2 id="work-heading" className="text-2xl font-semibold tracking-tight md:text-3xl">{projects.length && labels.work === "Work for businesses" ? <SiteText name="copy_home_work_case_heading" /> : labels.work}</h2>
        <div className="mt-8">
          {projects.length > 0 ? (
            <>
              <WorkCards items={projects} />
              <div className="mt-8"><Button href="/work-with-me" data-cta="home-work-all"><SiteText name="copy_home_work_view_all_projects" /></Button></div>
            </>
          ) : services.length > 0 ? (
            <>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {services.slice(0, 4).map((s) => (
                  <li key={s.title} className={`group rounded-panel bg-card p-6 ${cardHover}`}>
                    <span data-icon-badge="true" className="mb-4 grid h-11 w-11 place-items-center rounded-full bg-brand/10 text-brand group-hover:bg-brand group-hover:text-white"><SmartIcon title={s.title} secondary={s.text} fields={s} legacyUrl={s.icon}/></span><h3 className="text-lg font-semibold leading-snug tracking-tight">{s.title}</h3>
                    <p className="mt-2 text-sm text-muted">{s.text}</p>{s.detailPath && <Link className="mt-4 inline-flex text-sm font-semibold underline underline-offset-4" href={s.detailPath}>View service</Link>}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/contact#book" data-cta="home-services"><SiteText name="copy_home_work_book_free_call" /></Button>
                <Button href="/work-with-me" data-cta="home-work-all"><SiteText name="copy_home_work_view_all_work" /></Button>
              </div>
            </>
          ) : (
            <EmptyState><SiteText name="copy_home_work_selected_projects_are_coming_soon" /></EmptyState>
          )}
        </div>
      </section>

      <div className="pt-10 md:pt-12"><CourseFinder courses={courses} /></div>

      {/* Section 2: For students (courses) */}
      <section id="courses" aria-labelledby="courses-heading" className="mx-auto max-w-7xl px-5 pb-12 pt-8 md:px-8 md:pb-16 md:pt-10">
        <h2 id="courses-heading" className="text-2xl font-semibold tracking-tight md:text-3xl">{labels.courses}</h2>
        <div className="mt-8">
          {homeCourses.length > 0 ? (
            <>
              <CourseCards courses={homeCourses} four />
              <div className="mt-8"><Button href="/training" data-cta="home-courses">View all courses</Button></div>
            </>
          ) : (
            <EmptyState><SiteText name="copy_home_courses_courses_are_coming_soon" /></EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
