import type { SmartIconFields } from "@/lib/smart-icons";
export type Service = SmartIconFields & { title: string; text: string; icon?: string | null; consulting?: boolean; workWithMe?: boolean };
// No bundled records; use the admin to create content.
export const services: Service[] = [];
