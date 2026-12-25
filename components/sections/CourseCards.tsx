import { CourseCard, type CourseCardData } from "@/components/training/CourseCard";
import { EmptyState } from "@/components/ui/EmptyState";
export function CourseCards({ courses, four = false }: { courses: CourseCardData[]; four?: boolean }) {
  if (!courses.length) return <EmptyState>Courses are coming soon.</EmptyState>;
  return <ul className={`site-card-grid grid sm:grid-cols-2 ${four ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>{(four ? courses.slice(0, 4) : courses).map((course)=><li key={course.slug} className="min-w-0"><CourseCard course={course}/></li>)}</ul>;
}
