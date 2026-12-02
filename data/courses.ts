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
};
export const courses: Course[] = [
  { slug: "graphic-designing-with-ai", title: "Graphic Designing with AI", summary: "Learn design fundamentals and use AI tools to speed up your workflow." },
  { slug: "digital-marketing", title: "Digital Marketing", summary: "Learn how to plan, run and measure marketing across channels." },
  { slug: "e-commerce-with-ai", title: "E-Commerce with AI", summary: "Learn to set up and grow an online store with AI-assisted tools." },
  { slug: "video-animation", title: "Video Animation", summary: "Learn to create animated videos from idea to final export." },
];
