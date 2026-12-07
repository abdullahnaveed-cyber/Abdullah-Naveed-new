import {canTransfer} from "@/lib/content-transfer";
import {canReorder} from "@/lib/content-order-policy";
import {savedRating,testimonialRatingSummary} from "@/lib/testimonial-rating-summary";
import { parseTags, tagText } from "@/lib/seo-fields";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldPath, type Query } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/admin-auth";
import { collections } from "@/lib/admin-collections";
import { FaqBulkUpload } from "@/components/admin/FaqBulkUpload";
import { ServiceBulkUpload } from "@/components/admin/ServiceBulkUpload";
import { CourseBulkUpload } from "@/components/admin/CourseBulkUpload";
import { getHomeLayout } from "@/lib/home-layout";
import { testimonialStatus } from "@/lib/testimonial-visibility";
import { showHomeTestimonials } from "@/app/admin/(protected)/home/actions";
import { ContentList } from "@/components/admin/ContentList";
import { TestimonialMotionSettings } from "@/components/admin/TestimonialMotionSettings";
import { Badge, Card, Notice, PageHeader, btnDark, btnLight } from "@/components/admin/ui";
import { ADMIN_LIST_PAGE_SIZE, listCursor, listFields, supportsPagedList, adminListHref } from "@/lib/admin-list-policy";

export default async function ContentPage({ params, searchParams }: { params: Promise<{ collection: string }>; searchParams: Promise<{ error?: string; saved?: string; view?:string; after?:string }> }) {
  await requireAdmin();
  const { collection } = await params;
  const cfg = collections[collection];
  if (!cfg || !Object.prototype.hasOwnProperty.call(collections, collection)) notFound();
  const { error, saved, view, after } = await searchParams;
  const canPage=supportsPagedList(collection);
  const paged=canPage&&(view==='paged'||(collection==='activityPhotos'&&view!=='all'));
  const col=adminDb().collection(collection), fields=listFields(collection);
  let query:Query=fields?col.select(...fields):col;
  if(paged){query=query.orderBy(FieldPath.documentId()).limit(ADMIN_LIST_PAGE_SIZE+1);if(listCursor(after))query=query.startAfter(after);}
  const snap=await query.get();
  const docs=paged?snap.docs.slice(0,ADMIN_LIST_PAGE_SIZE):snap.docs;
  const next=paged&&snap.size>ADMIN_LIST_PAGE_SIZE?docs[docs.length-1].id:undefined;
  const mapped=docs.map(d=>({id:d.id,data:d.data() as Record<string,unknown>}));
  const items=paged?mapped:mapped.sort((a,b)=>collection==='posts'?String(b.data.date??'').localeCompare(String(a.data.date??'')):Number(a.data.order??0)-Number(b.data.order??0));
  const testimonialSectionEnabled = collection === "testimonials" ? (await getHomeLayout()).find(s => s.key === "testimonials")?.visible === true : false;
  const readyTestimonials = collection === "testimonials" ? items.filter(i => testimonialStatus(i.data) === "visible").length : 0;
  const ratingSummary=collection === "testimonials" ? testimonialRatingSummary(items.map(i=>i.data)) : null;
  const draft=(d:Record<string,unknown>)=>d.hidden===true||d.visible===false||d.published===false;
  return (
    <>
      <PageHeader
        title={cfg.label}
        badges={<span className="text-sm text-[#616161]">{items.length} {items.length === 1 ? "item" : "items"}{paged?' on this database page':''}</span>}
        actions={<>{collection === "courses" && <><Link className={btnLight} href="#course-bulk-upload">Bulk upload</Link><Link className={btnLight} href="/admin/course-visibility">Visibility &amp; revisions</Link></>}{collection === "services" && <Link className={btnLight} href="#service-bulk-upload">Bulk upload</Link>}{(collection==='services'||collection==='courses')&&<Link className={btnLight} href="/admin/import-history">Import history</Link>}{canTransfer(collection)&&<Link className={btnLight} href={`/admin/content-tools/${collection}/transfer`}>Import / export</Link>}{canReorder(collection)&&<Link className={btnLight} href={`/admin/content-tools/${collection}/order`}>Display order</Link>}{collection === "testimonials" && <><Link href="/admin/testimonial-submissions" className={btnLight}>Review submissions</Link><Link href="/testimonials" target="_blank" rel="noopener noreferrer" className={btnLight}>Public feedback form</Link></>}{(collection === "faqs" || collection === "seoFaqs") && <Link href="/faq" target="_blank" rel="noopener noreferrer" prefetch={false} className={btnLight}>Preview FAQ page</Link>}<Link href={`/admin/content/${collection}/new`} className={btnDark}>Add {cfg.singular}</Link></>}
      />
      {error && <Notice kind="error">{error}</Notice>}
      {saved && <Notice kind="success">{saved === "1" ? "Saved. The site updates within a minute." : saved}</Notice>}
      {(collection === "faqs" || collection === "seoFaqs") && <p className="mb-4 text-sm text-[#616161]">The full FAQ page is a private admin preview. Only regular FAQs selected for public sections appear on those sections.</p>}
      {collection === "faqs" && <FaqBulkUpload />}
      {collection === "services" && <ServiceBulkUpload />}
      {collection === "courses" && <CourseBulkUpload />}
      {collection === "seoFaqs" && <p className="mb-4 text-sm"><Link className="underline" href="/admin/content/faqs">← Back to FAQs / bulk upload</Link></p>}
      {collection === "affiliations" && <p className="mb-4 text-sm text-[#616161]">Only organizations saved in this module appear on the website. Add your current or past affiliations here.</p>}
      {collection === "activities" && <p className="mb-4 text-sm text-[#616161]">Tick both Published and Show on homepage on an activity to display it in the latest three homepage activities.</p>}
      {ratingSummary && <div className="mb-4 grid gap-3 sm:grid-cols-2"><Card className="p-4"><p className="text-sm text-[#616161]">Average saved rating · eligible records</p><p className="mt-2 text-2xl font-semibold">{ratingSummary.average===null?"Not rated":`${ratingSummary.average.toFixed(2)} / 5`}</p></Card><Card className="p-4"><p className="text-sm text-[#616161]">Eligible rated testimonials</p><p className="mt-2 text-2xl font-semibold">{ratingSummary.count}</p></Card></div>}
      {collection === "testimonials" && <TestimonialMotionSettings />}
      {collection === "testimonials" && <Card className="mb-5 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-sm font-semibold">Homepage testimonial status</h2><p className="mt-1 text-sm text-[#616161]">{readyTestimonials} of {items.length} records ready to display. A name and either testimonial text or a valid video URL are required.</p></div>
          <Badge tone={testimonialSectionEnabled ? "success" : "warning"}>{testimonialSectionEnabled ? "Section enabled" : "Section hidden"}</Badge>
        </div>
        <p className="mt-3 text-sm text-[#616161]">{!testimonialSectionEnabled ? "The entire testimonial section is hidden by the home page layout settings." : readyTestimonials === 0 ? "Add a real testimonial or unhide and complete an existing record to display this section." : "Eligible testimonials appear in their matching audience tab on the homepage."}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {!testimonialSectionEnabled && <form action={showHomeTestimonials}><button type="submit" className={btnDark}>Enable on homepage</button></form>}
          <Link href="/admin/home" className={btnLight}>Home page layout</Link>
          {testimonialSectionEnabled && readyTestimonials > 0 && <Link href="/#testimonials" className={btnLight}>View testimonials</Link>}
        </div>
      </Card>}
      {canPage&&<Card className="mb-4 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-semibold text-sm">{paged?'Database pages':'All records · metadata view'}</p><p className="mt-1 text-xs text-[#616161]">{paged?'Up to 40 records ordered by ID. Search, sort, tags, selection and CSV apply to this database page only.':'Search and export across all records in the original display order. Use database pages for large collections.'}</p></div><Link className={btnLight} href={paged?adminListHref(collection)+(collection==='activityPhotos'?'?view=all':''):adminListHref(collection,true)} prefetch={false}>{paged?'Show all records':'Use database pages'}</Link></div></Card>}
      <Card>
        {items.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#616161]">{paged?'No records on this database page.':collection === "testimonials" ? "No testimonials yet. Add real feedback to show this section on the homepage." : collection === "seoFaqs" ? "No SEO-only FAQs yet. Import a workbook from FAQs or add a question." : ["activities", "activityPhotos", "certifications", "affiliations"].includes(collection) ? `No ${cfg.label.toLowerCase()} added yet.` : `Nothing added here yet. Add your first ${cfg.singular} when ready.`}</p>
        ) : (
          <ContentList key={`${collection}:${paged?after||'first':'all'}`} collection={collection} singular={cfg.singular} rows={items.map(({ id, data }) => ({
            id, rating: collection === "testimonials" ? savedRating(data.rating) : undefined, title: cfg.listLabel(data) || "(untitled)", meta: cfg.listMeta?.(data) || "", tags: parseTags(tagText(data.tags)),
            status: collection === "courses" ? (draft(data)?"Draft":"Published") : collection === "posts" || collection === "activities" ? (data.published ? "Published" : "Draft") : collection === "testimonials" ? (testimonialStatus(data) === "hidden" ? "Hidden" : testimonialStatus(data) === "incomplete" ? "Incomplete" : testimonialSectionEnabled ? "Visible" : "Section hidden") : collection === "affiliations" || collection === "certifications" ? (data.hidden ? "Hidden" : "Visible") : collection === "pages" ? (data.visible === false ? "Hidden" : "Visible") : "",
            detail: (
                <Link href={`/admin/content/${collection}/${id}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-[#f6f6f7] sm:gap-4">
                  {collection === "activityPhotos" && typeof data.image === "string" && data.image.startsWith("data:image/") && <img src={data.image} alt="" loading="lazy" decoding="async" className="h-12 w-16 shrink-0 rounded object-cover" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{cfg.listLabel(data) || "(untitled)"}</p>
                    {cfg.listMeta && <p className="truncate text-xs text-[#616161]">{cfg.listMeta(data)}</p>}
                    {tagText(data.tags) && <p className="truncate text-xs text-[#616161]">Tags: {tagText(data.tags)}</p>}
                  </div>
                  <div className="flex max-w-full flex-wrap items-center gap-2">
                    {collection==='courses'&&<Badge tone={draft(data)?'neutral':'success'}>{draft(data)?'Draft':'Published'}</Badge>}
                    {(collection === "posts" || collection === "activities") && <Badge tone={data.published ? "success" : "neutral"}>{data.published ? "Published" : "Draft"}</Badge>}
                    {collection === "activities" && data.featured === true && data.published === true && <Badge tone="success">Homepage</Badge>}
                    {collection === "affiliations" && <Badge tone={data.hidden ? "neutral" : "success"}>{data.hidden ? "Hidden" : "Visible"}</Badge>}
                    {collection === "testimonials" && <Badge tone={testimonialStatus(data) === "hidden" ? "neutral" : testimonialStatus(data) === "incomplete" || !testimonialSectionEnabled ? "warning" : "success"}>{testimonialStatus(data) === "hidden" ? "Hidden" : testimonialStatus(data) === "incomplete" ? "Incomplete" : testimonialSectionEnabled ? "Visible" : "Section hidden"}</Badge>}
                    {collection === "certifications" && <Badge tone={data.hidden ? "neutral" : "success"}>{data.hidden ? "Hidden" : "Visible"}</Badge>}
                    {data.source === "ai-agent" && <Badge tone="info">AI draft</Badge>}
                  </div>
                </Link>
            ),
          }))} />
        )}
      </Card>
      {paged&&<nav aria-label="Database pages" className="mt-4 flex flex-wrap gap-2">{after&&<Link prefetch={false} className={btnLight} href={adminListHref(collection,true)}>First database page</Link>}{next&&<Link prefetch={false} className={btnDark} href={adminListHref(collection,true,next)}>Next database page</Link>}</nav>}
    </>
  );
}
