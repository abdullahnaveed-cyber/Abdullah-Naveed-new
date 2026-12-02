import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin-auth";
import { getSettings, SETTINGS_LABELS } from "@/lib/settings";
import { editSections } from "@/lib/edit-sections";
import { FONT_OPTIONS } from "@/lib/theme";
import { Editor } from "@/components/admin/Editor";

export const metadata: Metadata = { title: "Editor", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function EditorPage() {
  await requireAdmin();
  const cfg = (await getSettings()) as unknown as Record<string, unknown>;
  const labels = SETTINGS_LABELS as unknown as Record<string, string>;
  const initial: Record<string, string> = {};
  const sections = editSections.map((s) => ({
    id: s.id,
    title: s.title,
    help: s.help,
    page: s.page,
    manage: s.manage,
    fields: s.keys.map((k) => {
      initial[k] = typeof cfg[k] === "string" ? (cfg[k] as string) : cfg[k] == null ? "" : String(cfg[k]);
      return { key: k, label: labels[k] ?? k };
    }),
  }));
  return <Editor sections={sections} initial={initial} fontOptions={FONT_OPTIONS.map((f) => ({ value: f.value, label: f.label }))} />;
}
