export type Testimonial = { quote: string; name: string; role: string; audience?: "client" | "student"; showConsulting?: boolean; image?: string; videoUrl?: string; videoLayout?: string; videoShape?: string; videoPoster?: string; rating?: number; order?: number };
// Real testimonials only. Empty = the section stays hidden on the site.
export const testimonials: Testimonial[] = [];
