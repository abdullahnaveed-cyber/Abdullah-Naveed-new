import { SITE_URL, site } from "@/data/site";
import { courses } from "@/data/courses";

// Served at /llms.txt. Generated so links always use the current domain.
export function GET() {
  const body = `# ${site.name}

> ${site.description}

${site.name} is based in ${site.location}. Positioning: ${site.positioning}.

## Roles
- CEO & Founder, Graphon Technology (brand strategy and AI marketing consultancy)
- Co-Founder, ASWA Digital
- E-Commerce & Performance Marketing Trainer, TNS Trainings Karachi
- Team Lead, SMIT (Saylani Mass IT Training)
- Past experience: NexSkill Karachi

## Services
- Brand strategy and AI marketing consulting: ${SITE_URL}/consulting
- Agency and project work: ${SITE_URL}/work-with-me

## Courses (${SITE_URL}/training)
${courses.map((c) => `- ${c.title}: ${c.summary}`).join("\n")}

## Key pages
- About: ${SITE_URL}/about
- Blog: ${SITE_URL}/blog
- Contact and free call: ${SITE_URL}/contact
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
