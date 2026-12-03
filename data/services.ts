import type { SmartIconFields } from "@/lib/smart-icons";
import type { SeoFields } from '@/lib/seo-fields';
export type Service = SmartIconFields & SeoFields & { title: string; text: string; icon?: string | null; consulting?: boolean; workWithMe?: boolean; id?: string; detailPath?: string };
export type ServiceDetail = Service & { id: string; detailPath: string; overview: string; audience: string; deliverables: string[]; process: string; image?: string; imageAlt: string; noindex: boolean };
// No bundled records; use the admin to create content.
export const services: Service[] = [];
