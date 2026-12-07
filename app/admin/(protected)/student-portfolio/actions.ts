'use server';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { STUDENT_PROJECTS, projectId, validateStudentProject } from '@/lib/student-portfolio-policy';
const path = '/admin/student-portfolio';
function refresh() { revalidatePath(path); revalidatePath('/training'); revalidatePath('/student-portfolio'); revalidatePath('/student-portfolio/[id]','page'); revalidatePath('/sitemap.xml'); }
export async function saveStudentProject(form:FormData):Promise<{error:string}|void> {
  await requireAdmin();
  const id = form.get('id'); if (id !== null && id !== '' && !projectId(id)) return {error:'Invalid project ID.'};
  const parsed = validateStudentProject(form); if ('error' in parsed) return parsed;
  try {
    const db=adminDb(), col=db.collection(STUDENT_PROJECTS);
    if (projectId(id)) {
      const ref=col.doc(id);
      await db.runTransaction(async tx=>{const old=await tx.get(ref);if(!old.exists||old.data()?.archived===true)throw Error('Project unavailable or archived');tx.update(ref,{...parsed.data,updatedAt:FieldValue.serverTimestamp()});});
    } else { await col.add({...parsed.data,createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()}); }
  } catch (error) { console.error('Student project save failed',error); return {error:'Could not save the project. No successful save was confirmed.'}; }
  refresh(); redirect(`${path}?saved=1`);
}
export async function removeStudentProject(form:FormData):Promise<void> {
  await requireAdmin(); const id=form.get('id'); if(!projectId(id)) redirect(`${path}?error=Invalid%20project`);
  const intent=form.get('intent'); if(intent!=='archive'&&intent!=='unpublish'&&intent!=='restore') redirect(`${path}?error=Invalid%20action`);
  try {
    const db=adminDb(), ref=db.collection(STUDENT_PROJECTS).doc(id);
    await db.runTransaction(async tx=>{
      const old=await tx.get(ref);if(!old.exists)throw Error('Missing project');
      const archived=old.data()?.archived===true;
      if(intent==='restore'){
        if(!archived)throw Error('Project is not archived');
        // Restoring must never republish automatically; reconfirm the creator's permission.
        tx.update(ref,{archived:false,archivedAt:FieldValue.delete(),published:false,consent:false,updatedAt:FieldValue.serverTimestamp()});
      }else if(intent==='archive'){
        if(archived)return;
        tx.update(ref,{archived:true,archivedAt:FieldValue.serverTimestamp(),published:false,consent:false,updatedAt:FieldValue.serverTimestamp()});
      }else{
        tx.update(ref,{published:false,updatedAt:FieldValue.serverTimestamp()});
      }
    });
  }
  catch (error) { console.error('Student project removal failed',error); redirect(`${path}?error=Could%20not%20complete%20the%20action`); }
  refresh();redirect(`${path}?saved=1`);
}
