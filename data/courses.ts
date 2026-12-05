import type { SeoFields } from "@/lib/seo-fields";
import type { SmartIconFields } from "@/lib/smart-icons";
export type Course = SmartIconFields & SeoFields & {
  slug: string;
  title: string;
  summary: string;
  duration?: string;
  topics?: string[];
  image?: string;
  overview?: string;
  audience?: string;
  outcomes?: string[];
  delivery?: string;
  admissionOpen?: boolean;
  richBody?: string;
};
export const courses: Course[] = [];
