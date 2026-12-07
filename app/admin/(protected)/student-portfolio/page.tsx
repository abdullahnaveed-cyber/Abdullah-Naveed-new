import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { getCourses } from '@/lib/content';
import { STUDENT_PROJECTS, projectFields, projectId, projectImage, readStudentProject, MAX_STUDENT_IMAGE, type StudentProject } from '@/lib/student-portfolio-policy';
import { ImageInput } from '@/components/admin/ImageInput';
import { SaveForm, RecordSaveButtons } from '@/components/admin/SaveForm';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { Card, PageHeader, Notice, btnDark, btnLight, btnDanger, input } from '@/components/admin/ui';
import { saveStudentProject, removeStudentProject } from './actions';
const path='/admin/student-portfolio';
const empty:StudentProject={id:'',title:'',student:'',course:'',summary:'',description:'',href:'',consent:false,published:false,featured:false,branding:false,hasImage:false,order:0};
export default async function StudentPortfolioAdmin({searchParams}:{searchParams:Promise<{edit?:string;saved?:string;error?:string}>}){
  await requireAdmin(); const params=await searchParams, id=params.edit;
  if(id!==undefined&&!projectId(id))notFound();
  const col=adminDb().collection(STUDENT_PROJECTS);
  const [snapshot,courses,doc]=await Promise.all([col.select(...projectFields).get(),getCourses(),id?col.doc(id).get():Promise.resolve(null)]);
  if(id&&(!doc?.exists||doc.data()?.archived===true))notFound();
  const data=doc?.data(), p=data&&id?readStudentProject(id,data):empty;
  const image=data&&projectImage(data.image)?data.image:'';
  const projects=snapshot.docs.map(d=>readStudentProject(d.id,d.data())).sort((a,b)=>a.order-b.order||a.title.localeCompare(b.title));
  const courseNames=[...new Set([...courses.map(c=>c.title),...(p.course?[p.course]:[])].filter(Boolean))].sort();
  return <><PageHeader title="Student portfolio" badges={<span className="text-sm text-[#616161]">{projects.length} projects</span>} actions={<><Link href="/student-portfolio" target="_blank" rel="noopener noreferrer" className={btnLight}>View public showcase</Link><Link href={path} className={btnDark}>Add project</Link></>}/>
  {params.saved&&<Notice kind="success">Student portfolio updated.</Notice>}{params.error&&<Notice kind="error">{params.error}</Notice>}
  <div className="mb-6 grid gap-3 sm:grid-cols-4">{[{label:'All projects',count:projects.length},{label:'Published',count:projects.filter(x=>!x.archived&&x.published&&x.consent&&x.hasImage).length},{label:'Drafts / hidden',count:projects.filter(x=>!x.archived&&(!x.published||!x.consent||!x.hasImage)).length},{label:'Archived',count:projects.filter(x=>x.archived).length}].map(x=><Card key={x.label} className="p-4"><p className="text-sm text-[#616161]">{x.label}</p><p className="mt-2 text-2xl font-semibold">{x.count}</p></Card>)}</div>
  <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
    <Card className="p-5"><h2 className="mb-4 text-lg font-semibold">{id?'Edit student project':'Add student project'}</h2><p className="mb-5 text-sm text-[#616161]">Projects are private drafts until you confirm permission and publish. Do not upload private student data or unlicensed work.</p>
      <SaveForm key={id||'new'} id="student-project-form" action={saveStudentProject}>
        <input type="hidden" name="id" value={p.id}/>
        <label className="block text-sm font-medium">Project title<input className={`${input} mt-1`} name="title" required maxLength={120} defaultValue={p.title}/></label>
        <label className="block text-sm font-medium">Student / team display name<input className={`${input} mt-1`} name="student" required maxLength={100} defaultValue={p.student}/></label>
        <label className="block text-sm font-medium">Course<input list="student-project-courses" className={`${input} mt-1`} name="course" required maxLength={120} defaultValue={p.course}/><datalist id="student-project-courses">{courseNames.map(c=><option key={c} value={c}/>)}</datalist></label>
        <label className="block text-sm font-medium">Short description<textarea className={`${input} mt-1`} name="summary" required maxLength={400} rows={3} defaultValue={p.summary}/></label>
        <label className="block text-sm font-medium">Full project description<textarea className={`${input} mt-1`} name="description" maxLength={5000} rows={6} defaultValue={p.description}/></label>
        <label className="block text-sm font-medium">Project / external portfolio URL<input type="url" className={`${input} mt-1`} name="href" maxLength={500} defaultValue={p.href} placeholder="https://…"/></label>
        <ImageInput name="image" label="Project cover" defaultValue={image} maxSide={1200} maxChars={MAX_STUDENT_IMAGE} help="Recommended 1200 × 900. Required for publication. Upload an image with the creator's permission."/>
        <label className="block text-sm font-medium">Display order<input type="number" min={0} max={100000} step={1} className={`${input} mt-1`} name="order" defaultValue={p.order}/></label>
        <fieldset className="space-y-3 rounded-lg border p-4 text-sm"><legend className="px-1 font-semibold">Visibility and attribution</legend>
          <label className="flex items-start gap-2"><input type="checkbox" name="consent" defaultChecked={p.consent} className="mt-1"/>Student / creator has given permission to display this project and name publicly.</label>
          <label className="flex items-start gap-2"><input type="checkbox" name="published" defaultChecked={p.published} className="mt-1"/>Publish to the public showcase.</label>
          <label className="flex items-start gap-2"><input type="checkbox" name="featured" defaultChecked={p.featured} className="mt-1"/>Prioritize as a featured project.</label>
          <label className="flex items-start gap-2"><input type="checkbox" name="branding" defaultChecked={p.branding} className="mt-1"/>Add training showcase logo badge (only with permission; creator credit remains visible).</label>
        </fieldset><RecordSaveButtons another={false}/>{id&&<Link className="inline-block text-sm underline" href={path}>Cancel editing</Link>}
      </SaveForm>
    </Card>
    <Card className="p-5"><h2 className="mb-4 text-lg font-semibold">Manage projects</h2>{!projects.length?<p className="text-sm text-[#616161]">No student projects yet.</p>:<ul className="divide-y divide-[#e5e5e8]">{projects.map(x=>{const visible=!x.archived&&x.published&&x.consent&&x.hasImage&&!!(x.title&&x.student&&x.course&&x.summary);return <li key={x.id} className="space-y-3 py-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="break-words font-semibold">{x.title}</p><p className="break-words text-sm text-[#616161]">{x.student} · {x.course}</p></div><span className="shrink-0 rounded-full bg-[#f0f0f0] px-2.5 py-1 text-xs">{x.archived?'Archived':visible?'Published':'Draft'}{x.featured?' · Featured':''}</span></div><div className="flex flex-wrap items-center gap-2"><>{x.archived?<form action={removeStudentProject}><input type="hidden" name="id" value={x.id}/><input type="hidden" name="intent" value="restore"/><ConfirmButton className={btnLight} message="Restore this project as a private draft?">Restore as draft</ConfirmButton></form>:<><Link className={btnLight} href={`${path}?edit=${encodeURIComponent(x.id)}`}>Edit</Link>{visible&&<Link className={btnLight} href={`/student-portfolio/${encodeURIComponent(x.id)}`} target="_blank" rel="noopener noreferrer">View</Link>}{x.published&&<form action={removeStudentProject}><input type="hidden" name="id" value={x.id}/><input type="hidden" name="intent" value="unpublish"/><ConfirmButton className={btnLight} message="Hide this project from the website?">Unpublish</ConfirmButton></form>}<form action={removeStudentProject}><input type="hidden" name="id" value={x.id}/><input type="hidden" name="intent" value="archive"/><ConfirmButton className={btnDanger} message="Archive and hide this student project? It can be restored as a private draft.">Archive</ConfirmButton></form></>}</></div></li>;})}</ul>}</Card>
  </div></>;
}
