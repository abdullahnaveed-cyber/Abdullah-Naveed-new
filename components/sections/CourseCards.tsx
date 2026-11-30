import type { Course } from "@/data/courses";
import { Button } from "@/components/ui/button";

export function CourseCards({ courses }: { courses: Course[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((c) => (
        <li
          key={c.slug}
          className="flex h-full flex-col rounded-panel bg-card p-4 transition duration-300 hover:-translate-y-1 motion-reduce:hover:translate-y-0"
        >
          <div className="relative">
            {c.image ? (
              <img src={c.image} alt={c.title} className="aspect-[4/3] w-full rounded-card object-cover" />
            ) : (
              <div className="aspect-[4/3] w-full rounded-card bg-brand/10" />
            )}

            {c.admissionOpen && (
              <span className="absolute right-2 top-2 flex overflow-hidden rounded-full text-[10px] font-bold uppercase tracking-wide">
                <span className="bg-[#1a1d21] px-2.5 py-1 text-white">Admission</span>
                <span className="bg-brand px-2.5 py-1 text-[#1a1d21]">Open</span>
              </span>
            )}
          </div>

          <h3 className="mt-4 text-lg font-semibold leading-snug tracking-tight">{c.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-muted">{c.summary}</p>

          <div className="mt-auto flex items-end justify-between gap-3 pt-5">
            <Button href="/contact?topic=enroll" data-cta={`course-${c.slug}`}>
              Enroll Now
            </Button>
            {c.duration && (
              <div className="text-right">
                <p className="text-xs text-muted">Duration</p>
                <p className="text-sm font-semibold">{c.duration}</p>
              </div>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
