import type { ReactNode } from "react";
import TestimonialsClient, { TestimonialMarqueeClient, type Testimonial } from "./TestimonialsClient";
import { readTestimonialPauseOnHover } from "@/lib/testimonial-motion";
export type { Testimonial } from "./TestimonialsClient";

// All existing server-rendered pages can keep importing the same component.
export async function TestimonialMarquee({ items, videoLabel }: { items: Testimonial[]; videoLabel?: ReactNode }) {
  if (!items.length) return null;
  return <TestimonialMarqueeClient items={items} videoLabel={videoLabel} pauseOnHover={await readTestimonialPauseOnHover()} />;
}

export default async function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;
  return <TestimonialsClient items={items} pauseOnHover={await readTestimonialPauseOnHover()} />;
}
