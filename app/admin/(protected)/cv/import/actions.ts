"use server";
import { requireAdmin } from "@/lib/admin-auth";
export async function importResume(_form: FormData): Promise<{error: string}> {
  await requireAdmin();
  return { error: "Bundled CV import is disabled. Add your own records in the content manager." };
}
