import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { importCollections, planImport, isOldMilestone, resumeProfile, type Snapshot } from "@/lib/resume-import";
import { PageHeader, Card, Notice, btnDark } from "@/components/admin/ui";
import { SaveForm } from "@/components/admin/SaveForm";
import { importResume } from "./actions";
export const dynamic="force-dynamic";
const labels={roles:"Experience",education:"Education",certifications:"Certifications",expertise:"Expertise",achievements:"Achievements",work:"Projects",skills:"Technical skills"};
export default async function ImportPage({searchParams}:{searchParams:Promise<{added?:string;skipped?:string;profile?:string}>}) {
  await requireAdmin();
  const db=adminDb();
  const [query,...lists]=await Promise.all([searchParams,...importCollections.map(c=>db.collection(c).get())] as const);
  const snapshot=Object.fromEntries(importCollections.map((c,i)=>[c,lists[i].docs.map(d=>({id:d.id,data:d.data()}))])) as Snapshot;
  const plan=planImport(snapshot);
  return <>
    <PageHeader title="Import CV data" crumb={{label:"CV Manager",href:"/admin/cv"}}/>
    {query.added!==undefined && <Notice kind="success">Last import: {Number(query.added)||0} records added; {Number(query.skipped)||0} skipped; {Number(query.profile)||0} empty profile fields filled.</Notice>}
    <p className="mb-4 text-sm">One-time import from your supplied resume. Preview only until you confirm. Existing records, contact details, statistics, images and settings will not be overwritten. New records become visible on the website.</p>
    <Card className="mb-6 space-y-4 p-5">
      <h2 className="font-semibold">Preview: {plan.filter(r=>r.status==="add").length} new (including optional records), {plan.filter(r=>r.status==="skip").length} skipped</h2>
      {importCollections.map(c=><details key={c} className="border-b pb-3"><summary className="cursor-pointer text-sm font-medium">{labels[c]} ({plan.filter(r=>r.collection===c && r.status==="add").length} new)</summary><ul className="mt-2 space-y-2 text-sm">{plan.filter(r=>r.collection===c).map(r=><li key={r.id+":"+r.label}><strong>{r.status==="add"?(isOldMilestone(r)?"Optional":"Add"):"Skip"}</strong> — {r.label}<div className="text-xs text-gray-600">{r.reason} · {r.source}</div>{r.status==="add"&&<details className="mt-1"><summary className="cursor-pointer text-xs">Review record</summary><dl className="space-y-1 whitespace-pre-wrap text-xs">{Object.entries(r.data).filter(([k])=>k!=="order").map(([k,v])=><div key={k}><dt className="font-medium">{k}</dt><dd>{String(v)}</dd></div>)}</dl></details>}</li>)}</ul></details>)}
    </Card>
    <SaveForm id="resume-import" action={importResume}>
      <Card className="space-y-3 p-5"><h2 className="font-semibold">Optional profile data</h2><p className="text-sm">The resume statement contains older student and experience figures. Leave this unchecked to keep your current profile. If checked, only empty title/statement fields will be filled.</p><details><summary className="cursor-pointer text-sm">Review resume title and statement</summary><p className="mt-2 text-sm font-medium">{resumeProfile.title}</p><p className="mt-2 text-sm">{resumeProfile.statement}</p></details><label className="flex items-center gap-2 text-sm"><input name="profile" type="checkbox"/> Fill empty profile fields</label></Card>
      {plan.some(r=>r.status==="add"&&isOldMilestone(r))&&<label className="flex items-center gap-2 text-sm"><input name="milestone" type="checkbox"/> Import the older 1,000+ students trained achievement from the resume (optional)</label>}
      <label className="flex items-center gap-2 text-sm"><input name="confirm" type="checkbox" required/> I reviewed the preview and want to publish new records. Existing records must remain unchanged.</label>
      <button type="submit" className={btnDark}>Import missing records</button>
    </SaveForm>
  </>;
}
