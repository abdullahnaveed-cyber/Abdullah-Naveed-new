import Link from "next/link";
import { notFound } from "next/navigation";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/admin-auth";
import { collections } from "@/lib/admin-collections";
import { FaqBulkUpload } from "@/components/admin/FaqBulkUpload";
import { Badge, Card, Notice, PageHeader, btnDark } from "@/components/admin/ui";

export default async function ContentPage({ params, searchParams }: { params: Promise<{ collection: string }>; searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireAdmin();
  const { collection } = await params;
  const cfg = collections[collection];
  if (!cfg) notFound();
  const { error, saved } = await searchParams;

  const snap = await adminDb().collection(collection).get();
  const items = snap.docs
    .map((d) => ({ id: d.id, data: d.data() as Record<string, unknown> }))
    .sort((a, b) => collection === "posts"
      ? String(b.data.date ?? "").localeCompare(String(a.data.date ?? ""))
      : Number(a.data.order ?? 0) - Number(b.data.order ?? 0));

  return (
    <>
      <PageHeader
        title={cfg.label}
        badges={<span className="text-sm text-[#616161]">{items.length} {items.length === 1 ? "item" : "items"}</span>}
        actions={<Link href={`/admin/content/${collection}/new`} className={btnDark}>Add {cfg.singular}</Link>}
      />
      {error && <Notice kind="error">{error}</Notice>}
      {saved && <Notice kind="success">{saved === "1" ? "Saved. The site updates within a minute." : saved}</Notice>}

      {collection === "faqs" && <FaqBulkUpload />}
      {collection === "seoFaqs" && <p className="mb-4 text-sm"><Link className="underline" href="/admin/content/faqs">← Back to FAQs / bulk upload</Link></p>}
      {collection === "affiliations" && <p className="mb-4 text-sm text-[#616161]">Built-in organizations: ASWA Digital, Graphon Technology, TNS Trainings, SMIT, NexSkill. Add the exact organization name to upload its logo, change its association or hide it. Existing names without a saved record remain visible.</p>}
      {collection === "activities" && <p className="mb-4 text-sm text-[#616161]">Tick both Published and Show on homepage on an activity to display it in the latest three homepage activities.</p>}
      <Card>
        {items.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#616161]">{collection === "seoFaqs" ? "No SEO-only FAQs yet. Import a workbook from FAQs or add a question." : ["activities", "activityPhotos", "certifications", "affiliations"].includes(collection) ? `No ${cfg.label.toLowerCase()} added yet.` : `Nothing added here yet, so the site shows its built-in content. Add your first ${cfg.singular} to replace it.`}</p>
        ) : (
          <ul className="divide-y divide-[#ebebeb]">
            {items.map(({ id, data }) => (
              <li key={id}>
                <Link href={`/admin/content/${collection}/${id}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-[#f6f6f7]">
                  {collection === "activityPhotos" && typeof data.image === "string" && data.image.startsWith("data:image/") && <img src={data.image} alt="" className="h-12 w-16 shrink-0 rounded object-cover" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{cfg.listLabel(data) || "(untitled)"}</p>
                    {cfg.listMeta && <p className="truncate text-xs text-[#616161]">{cfg.listMeta(data)}</p>}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {(collection === "posts" || collection === "activities") && <Badge tone={data.published ? "success" : "neutral"}>{data.published ? "Published" : "Draft"}</Badge>}
                    {collection === "activities" && data.featured === true && data.published === true && <Badge tone="success">Homepage</Badge>}
                    {(collection === "affiliations" || collection === "testimonials") && <Badge tone={data.hidden ? "neutral" : "success"}>{data.hidden ? "Hidden" : "Visible"}</Badge>}
                    {collection === "certifications" && <Badge tone={data.hidden ? "neutral" : "success"}>{data.hidden ? "Hidden" : "Visible"}</Badge>}
                    {data.source === "ai-agent" && <Badge tone="info">AI draft</Badge>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
