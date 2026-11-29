export type Testimonial = { quote: string; name: string; role: string; audience?: "client" | "student" };
// Real testimonials only. Empty = the section stays hidden on the site.
export const testimonials: Testimonial[] = [];
