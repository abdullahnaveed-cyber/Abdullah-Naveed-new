import { CourseCard, type CourseCardData } from "@/components/training/CourseCard";
import { EmptyState } from "@/components/ui/EmptyState";

export function CourseCards({ courses }: { courses: CourseCardData[] }) {
  if (!courses.length) return <EmptyState>Courses are coming soon.</EmptyState>;

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map(({ slug, title, summary, duration, image, admissionOpen }) => (
        <li key={slug} className="min-w-0">
          <CourseCard course={{ slug, title, summary, duration, image, admissionOpen }} />
        </li>
      ))}
    </ul>
  );
}
