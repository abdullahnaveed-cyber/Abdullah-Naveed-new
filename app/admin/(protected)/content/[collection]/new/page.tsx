import { notFound } from "next/navigation";
import Link from 'next/link';
import { requireAdmin } from "@/lib/admin-auth";
import { collections } from "@/lib/admin-collections";
import { ItemForm } from "@/components/admin/ItemForm";
import { Card,PageHeader,Notice,btnDark,btnLight,input } from '@/components/admin/ui';
import { createCourseDraft } from '@/app/admin/(protected)/course-visibility/create-draft';

export default async function NewItem({ params, searchParams }: { params: Promise<{ collection: string }>; searchParams: Promise<{ error?: string; saved?: string; fresh?: string }> }) {
  await requireAdmin();
  const { collection } = await params;
  const { error, saved, fresh } = await searchParams;
  const cfg = collections[collection];
  if (!cfg || !Object.prototype.hasOwnProperty.call(collections, collection)) notFound();
  if(collection==='courses')return <><PageHeader title="New course draft" crumb={{label:'Courses',href:'/admin/content/courses'}} actions={<Link className={btnLight} href="/admin/course-visibility">Manage visibility</Link>}/>{error&&<Notice kind="error">{error}</Notice>}<Card className="max-w-2xl p-5 sm:p-6"><p className="mb-5 text-sm text-[#616161]">Start with a private draft. After creating it, the full editor opens for cover image, syllabus, icons, SEO and course details. Publication is a separate action.</p><form action={createCourseDraft} className="space-y-4"><label className="block text-sm font-medium">Course name<input name="title" maxLength={100} required className={`${input} mt-1`}/></label><label className="block text-sm font-medium">Short description<textarea name="summary" rows={4} maxLength={1000} required className={`${input} mt-1`}/></label><label className="block text-sm font-medium">URL handle (optional)<input name="slug" maxLength={120} pattern="[a-z0-9-]+" className={`${input} mt-1`} placeholder="generated-from-course-name"/></label><button className={btnDark}>Create private draft</button></form></Card></>;

  return (
    <ItemForm
      key={`${collection}:${fresh || "new"}`}
      collectionKey={collection}
      cfg={cfg}
      title={`New ${cfg.singular}`}
      values={{}}
      error={error}
      saved={saved === "1" && fresh ? saved : undefined}
    />
  );
}
