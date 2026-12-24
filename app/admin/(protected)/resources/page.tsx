import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { listResourcesAdmin } from "@/lib/resources";
import { booksStorageConfigured, booksStorageTestMode, BOOKS_STORAGE_SETUP_MESSAGE, BOOKS_STORAGE_TEST_MODE_MESSAGE } from "@/lib/books-storage";
import { ResourceUpload } from "@/components/resources/ResourceUpload";
import { SearchListing } from "@/components/admin/SearchListing";
import { DescriptionField } from "@/components/admin/DescriptionField";
import { SITE_URL, site } from "@/data/site";
import { slugify } from "@/lib/slug";
export const dynamic = "force-dynamic";
const input = "w-full rounded-lg border border-[#d8d8d8] px-3 py-2.5 text-sm";
const label = "grid gap-1 text-sm font-semibold";
// Admin button hierarchy (2026-12-22): match the rest of admin (components/admin/ui.tsx
// rounded-lg, min-h-10, text-sm) instead of public-site gold pills, which looked
// oversized and gave every action equal weight.
// Primary = gold filled, ~42px; secondary = neutral outline; row = compact; danger = red outline.
const btn = "inline-flex min-h-[42px] max-w-full items-center justify-center gap-2 rounded-lg bg-[#cc991d] px-[18px] py-2.5 text-sm font-semibold text-[#2b2103] transition hover:bg-[#7a5c0f] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005bd3]";
const btn2 = "inline-flex min-h-10 max-w-full items-center justify-center gap-2 rounded-lg border border-[#c9cccf] bg-white px-3.5 py-2 text-sm font-medium text-[#1a1d21] transition hover:bg-[#f6f6f7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005bd3]";
const btnSm = "inline-flex min-h-10 max-w-full items-center justify-center gap-1.5 rounded-lg bg-[#cc991d] px-3 py-1.5 text-[13px] font-semibold text-[#2b2103] transition hover:bg-[#7a5c0f] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005bd3]";
const btn2Sm = "inline-flex min-h-10 max-w-full items-center justify-center gap-1.5 rounded-lg border border-[#c9cccf] bg-white px-3 py-1.5 text-[13px] font-medium text-[#1a1d21] transition hover:bg-[#f6f6f7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005bd3]";
const btnDangerSm = "inline-flex min-h-10 max-w-full items-center justify-center gap-1.5 rounded-lg border border-[#e0b8b3] bg-white px-3 py-1.5 text-[13px] font-medium text-[#b3261e] transition hover:bg-[#fdf0ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b3261e]";
const card = "rounded-2xl border border-[#e3e3e3] bg-white p-5";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
async function saveResource(fd: FormData) {
  "use server"; await requireAdmin();
  const id = str(fd, "id") || adminDb().collection("resources").doc().id;
  await adminDb().collection("resources").doc(id).set({
    title: str(fd, "title"), slug: slugify(str(fd, "slug") || str(fd, "title")), description: str(fd, "description"), category: str(fd, "category"),
    seoTitle: str(fd, "seoTitle").slice(0, 300), seoDescription: str(fd, "seoDescription").slice(0, 300),
    ogImage: /^https?:\/\//.test(str(fd, "ogImage")) ? str(fd, "ogImage").slice(0, 1000) : "",
    previewEnabled: fd.get("previewEnabled") === "on",
    previewPages: Math.max(1, Math.min(20, Number(str(fd, "previewPages")) || 3)),
    coverUrl: str(fd, "coverUrl"), externalUrl: str(fd, "externalUrl"),
    gated: fd.get("gated") === "on", published: fd.get("published") === "on", isLeadMagnet: fd.get("isLeadMagnet") === "on",
    order: Number(str(fd, "order")) || 0, updatedAt: new Date().toISOString(),
  }, { merge: true });
  revalidatePath("/admin/resources"); revalidatePath("/resources"); revalidatePath("/");
  redirect("/admin/resources?saved=1");
}
async function deleteResource(fd: FormData) {
  "use server"; await requireAdmin();
  await adminDb().collection("resources").doc(str(fd, "id")).delete();
  revalidatePath("/admin/resources"); revalidatePath("/resources");
  redirect("/admin/resources");
}
export default async function AdminResourcesPage({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string }> }) {
  await requireAdmin();
  const { edit, saved } = await searchParams;
  const { resources, error: loadError } = await listResourcesAdmin();
  const current = resources.find(r => r.id === edit);
  return <div className="grid gap-6">
    <div><h1 className="text-2xl font-bold">Free resources &amp; lead magnets</h1>
      <p className="mt-1 max-w-3xl text-sm text-[#5d6573]">Add free guides/templates for /resources. Gated resources ask for name, email and WhatsApp before download. Mark one as the homepage lead magnet (e.g. AI Marketing Starter Guide) and upload its PDF — the homepage form will deliver it.</p>
      <div className="mt-3 max-w-3xl rounded-xl bg-[#f6f6f7] p-4 text-sm leading-relaxed">
        <strong>How free downloads work:</strong> on submit, the visitor is saved in <strong>Admin &gt; Leads</strong> (Source: resource, topic = resource title) and as a subscriber record in Firestore (<code>newsletterSubscribers</code>, status “resource-lead” — no newsletter is sent without separate confirmation). The file then downloads immediately on screen, and the same watermarked copy is emailed to the visitor (with an admin notification to CONTACT_TO_EMAIL) when <code>RESEND_API_KEY</code> and <code>CONTACT_FROM_EMAIL</code> are set in Vercel env. Without those keys the on-screen download still works and no email is sent. Every served PDF copy — free preview, gated download, direct download and the homepage Starter Guide — is watermarked “© Abdullah Naveed” (with the recipient name/email on gated downloads); the stored original is never changed. Upload the PDF here to guarantee watermarking: an external link is stamped only when it is a reachable https PDF, otherwise the visitor is redirected to it unstamped. Screenshots cannot be blocked by any website — the named watermark is the traceable protection.
      </div></div>
    {saved && <p role="status" className="rounded-xl border border-[#bfe3c6] bg-[#eef8f0] p-4 text-sm font-semibold text-[#1c6b2a]">Saved. The public Resources page is updated.</p>}
    {loadError && <p role="alert" className="rounded-xl border border-[#f3c2bf] bg-[#fdeceb] p-4 text-sm font-semibold text-[#8c1d18]">{loadError}</p>}
    {booksStorageTestMode && <p role="status" className="rounded-xl border border-[#f0dfae] bg-[#fff8e1] p-4 text-sm font-semibold text-[#6b5205]">{BOOKS_STORAGE_TEST_MODE_MESSAGE}</p>}
    {!booksStorageConfigured && <p role="alert" className="rounded-xl border border-[#f0dfae] bg-[#fff8e1] p-4 text-sm font-semibold text-[#6b5205]">File uploads are not set up yet. {BOOKS_STORAGE_SETUP_MESSAGE}</p>}
    <section className={card}><h2 className="mb-4 text-lg font-bold">All resources ({resources.length})</h2>
      {resources.length === 0 ? <p className="text-sm text-[#5d6573]">No resources yet. Add the first one below.</p> :
      <div className="grid gap-4">{resources.map(r => <article key={r.id} className="rounded-xl border border-[#e3e3e3] p-4">
        <div className="flex flex-wrap items-center gap-3"><strong>{r.title || "(Untitled resource)"}</strong>
          <span className="rounded-full bg-[#f2e5c6] px-3 py-1 text-xs font-bold">{r.gated ? "Email-gated" : "Direct download"}</span>
          <span className="text-xs font-semibold">{r.published ? "Published" : "Draft"}</span><span className="text-xs font-semibold">{r.previewEnabled ? `Preview ON (${r.previewPages} pages)` : "Preview OFF"}</span>
          {r.isLeadMagnet && <span className="text-xs font-bold text-[#7a5c0f]">Homepage lead magnet</span>}
          <span className="text-xs text-[#5d6573]">File: {r.filePath || (r.externalUrl ? "external link" : "not uploaded")}</span></div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <a href={`/admin/resources?edit=${r.id}`} className={btn2Sm}>Edit</a>
          <form action={deleteResource}><input type="hidden" name="id" value={r.id} /><button className={btnDangerSm}>Delete</button></form>
        </div>
        <div className="mt-3 max-w-xl"><ResourceUpload id={r.id} /></div>
      </article>)}</div>}
    </section>
    <section className={card}><h2 className="mb-4 text-lg font-bold">{current ? `Edit: ${current.title}` : "Add resource"}</h2>
      <form action={saveResource} className="grid gap-4 md:grid-cols-2">
        <input type="hidden" name="id" value={current?.id ?? ""} />
        <label className={label}>Title *<input name="title" required defaultValue={current?.title ?? ""} className={input} /></label>
        <label className={label}>Category<input name="category" defaultValue={current?.category ?? ""} className={input} placeholder="e.g. AI Marketing" /></label>
        <DescriptionField className={`${label} md:col-span-2`} inputClassName={input} defaultValue={current?.description ?? ""} />
        <label className={label}>URL handle (slug)<input name="slug" defaultValue={current?.slug ?? ""} className={input} placeholder="e.g. ai-marketing-starter-guide" /><span className="text-xs font-normal text-[#5d6573]">Leave blank to generate it from the title. Page: /resources/this-handle</span></label>
        <label className={label}>Preview pages<input name="previewPages" type="number" min="1" max="20" defaultValue={current?.previewPages ?? 3} className={input} /><span className="text-xs font-normal text-[#5d6573]">This many first pages of the PDF show in the free preview (default 3).</span></label>
        <label className={label}>Cover image URL (optional)<input name="coverUrl" defaultValue={current?.coverUrl ?? ""} className={input} /></label>
        <label className={label}>External file link (optional, instead of upload)<input name="externalUrl" defaultValue={current?.externalUrl ?? ""} className={input} placeholder="https://…" /></label>
        <label className={label}>Sort order<input name="order" type="number" defaultValue={current?.order ?? 0} className={input} /></label>
        <div className="grid gap-2 text-sm font-semibold">
          <label className="flex items-center gap-2"><input type="checkbox" name="gated" defaultChecked={current ? current.gated : true} /> Ask name + email before download</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="published" defaultChecked={current?.published ?? false} /> Published (visible on /resources)</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="isLeadMagnet" defaultChecked={current?.isLeadMagnet ?? false} /> Homepage lead magnet (AI Marketing Starter Guide)</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="previewEnabled" defaultChecked={current ? current.previewEnabled : true} /> Free preview ON (show the first pages before download)</label>
        </div>
        <div className="md:col-span-2"><SearchListing key={current?.id ?? "new"} initialTitle={current?.seoTitle ?? ""} initialDescription={current?.seoDescription ?? ""} initialOgImage={current?.ogImage ?? ""} fallbackTitle={current?.title ?? ""} fallbackDescription={current?.description ?? ""} siteName={site.name} siteUrl={SITE_URL} path={current ? `/resources/${current.slug || current.id}` : ""} recordKey="resources" id={current?.id} /></div>
        <div><button className={btn}>Save resource</button></div>
      </form>
      <p className="mt-3 text-sm text-[#5d6573]">After saving, upload the PDF from the list above.</p>
    </section>
  </div>;
}
