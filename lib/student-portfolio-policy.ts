export const STUDENT_PROJECTS = 'studentProjects';
export const MAX_STUDENT_IMAGE = 450_000;
export const projectId = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(v);
export function projectLink(v: unknown): string | undefined {
  if (typeof v !== 'string' || v.length > 500 || /[\s\\\x00-\x1f\x7f]/.test(v)) return undefined;
  try { const u = new URL(v); return u.protocol === 'https:' && !u.username && !u.password ? u.href : undefined; } catch { return undefined; }
}
export function projectImage(v: unknown): v is string {
  return typeof v === 'string' && v.length <= MAX_STUDENT_IMAGE && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(v);
}
export const projectFields = ['title','student','course','summary','description','href','consent','published','featured','branding','hasImage','order','archived'] as const;
export type StudentProject = { id: string; title: string; student: string; course: string; summary: string; description: string; href: string; consent: boolean; published: boolean; featured: boolean; branding: boolean; hasImage: boolean; order: number; archived?: boolean };
const str = (v: unknown) => typeof v === 'string' ? v.trim() : '';
export function readStudentProject(id: string, data: Record<string, unknown>): StudentProject {
  return { id, archived: data.archived === true, title: str(data.title), student: str(data.student), course: str(data.course), summary: str(data.summary), description: str(data.description), href: projectLink(data.href) ?? '', consent: data.consent === true, published: data.published === true, featured: data.featured === true, branding: data.branding === true, hasImage: data.hasImage === true, order: typeof data.order === 'number' && Number.isFinite(data.order) ? data.order : 0 };
}
export function isPublicProject(p: StudentProject): boolean {
  return projectId(p.id) && p.archived !== true && p.published && p.consent && p.hasImage && !!(p.title && p.student && p.course && p.summary);
}
export function validateStudentProject(form: FormData): { error: string } | { data: Omit<StudentProject,'id'> & {image:string} } {
  const limits = {title:120,student:100,course:120,summary:400,description:5000,href:500} as const;
  const text = {} as Record<keyof typeof limits,string>;
  for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
    const raw = form.get(key);
    if (raw !== null && typeof raw !== 'string') return {error:`Invalid ${key}.`};
    const value = str(raw); if (value.length > limits[key]) return {error:`${key} is too long.`}; text[key]=value;
  }
  if (!text.title || !text.student || !text.course || !text.summary) return {error:'Title, student name, course and summary are required.'};
  if (text.href && !projectLink(text.href)) return {error:'Enter a valid HTTPS project URL.'};
  const image = form.get('image') ?? '';
  if (image !== '' && !projectImage(image)) return {error:'Choose a valid compressed JPEG cover (maximum 450,000 encoded characters).'};
  const order = Number(form.get('order') || 0);
  if (!Number.isInteger(order) || order < 0 || order > 100000) return {error:'Order must be a whole number between 0 and 100000.'};
  const consent = form.get('consent') === 'on', published = form.get('published') === 'on';
  if (published && (!consent || !image)) return {error:'Publication requires student permission and a cover image.'};
  return { data: {...text, href: projectLink(text.href) ?? '', image: image as string, hasImage: !!image, consent, published, featured: form.get('featured') === 'on', branding: form.get('branding') === 'on', order} };
}
