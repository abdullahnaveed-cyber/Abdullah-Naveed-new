export type Testimonial = { quote: string; name: string; role: string; audience?: "client" | "student"; image?: string; videoUrl?: string; order?: number; rating?: number };
// Real testimonials only. Empty = the section stays hidden on the site.
export const testimonials: Testimonial[] = [];
