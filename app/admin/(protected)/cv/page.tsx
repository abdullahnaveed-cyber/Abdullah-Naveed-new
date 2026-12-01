import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { getCvConfig } from "@/lib/cv-data";
import { cvKeys, cvSections, cvFlags, cvFlagLabels } from "@/lib/cv-config";
import { PageHeader, Card, Notice, btnDark, btnLight, input } from "@/components/admin/ui";
import { SaveForm } from "@/components/admin/SaveForm";
import { ImageInput } from "@/components/admin/ImageInput";
import { saveCv } from "./actions";
export default async function CvManager({searchParams}: {searchParams: Promise<{saved?:string}>}) {
  await requireAdmin();
  const [cfg, profile, query] = await Promise.all([getCvConfig(), adminDb().collection("profile").doc("main").get(), searchParams]);
  const m = profile.data() ?? {};
  return <>
    <PageHeader title="CV Manager" actions={<><Link className={btnLight} href="/admin/cv/import">Import CV data</Link><a className={btnLight} href="/api/cv?preview=1&inline=1" target="_blank" rel="noreferrer">Preview PDF</a><a className={btnDark} href="/api/cv?preview=1">Download PDF</a></>}/>
    {query.saved && <Notice kind="success">CV settings saved. The next download uses the latest website data.</Notice>}
    <p className="mb-5 text-sm">The black and gold A4 CV uses your existing website records. Save changes before previewing. Public download uses the same selection below.</p>
    <SaveForm id="cv-settings" action={saveCv}>
      <Card className="space-y-4 p-5"><h2 className="font-semibold">Shared professional profile</h2>
        <label className="block text-sm">Professional title<input name="title" className={input} maxLength={180} defaultValue={String(m.title ?? "")}/></label>
        <label className="block text-sm">Professional statement (also appears on About)<textarea name="statement" className={input} rows={6} maxLength={4000} defaultValue={String(m.statement ?? "")}/></label>
        <label className="block text-sm">Address (optional)<input name="address" className={input} maxLength={250} defaultValue={String(m.address ?? "")}/></label>
        <ImageInput name="photo" label="Optional CV portrait" defaultValue={cfg.photo} maxChars={650000} maxSide={1000} help="Upload a JPG/PNG for the CV only. Otherwise the site story or hero JPEG/PNG photo is used."/>
        <Link href="/admin/settings" className="text-sm underline">Edit shared name and contact information in Site settings</Link>
      </Card>
      <Card className="space-y-3 p-5"><h2 className="font-semibold">Visibility and contact details</h2>
        {cvFlags.map(k=><label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" name={k} defaultChecked={cfg[k]}/>{cvFlagLabels[k]}</label>)}
      </Card>
      <Card className="space-y-3 p-5"><h2 className="font-semibold">CV sections</h2>
        {cvKeys.map(k=><label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" name={`section_${k}`} defaultChecked={cfg.sections[k]}/>{cvSections[k]}</label>)}
        <p className="text-xs text-gray-600">Individual records can be excluded in their original content forms. Activities are opt-in and must be published.</p>
      </Card>
      <button type="submit" className={btnDark}>Save CV settings</button>
    </SaveForm>
    <Card className="mt-6 space-y-3 p-5"><h2 className="font-semibold">Manage source data</h2><div className="flex flex-wrap gap-2">{Object.entries({roles:"Experience",education:"Education",certifications:"Certifications",expertise:"Expertise",achievements:"Achievements",work:"Projects",skills:"Technical skills",activities:"Activities"}).map(([k,v])=><Link key={k} href={`/admin/content/${k}`} className={btnLight}>{v}</Link>)}</div></Card>
  </>;
}
