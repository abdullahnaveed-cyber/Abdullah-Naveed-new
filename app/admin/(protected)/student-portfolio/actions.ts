'use server';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { STUDENT_PROJECTS, projectId, validateStudentProject } from '@/lib/student-portfolio-policy';
const path = '/admin/student-portfolio';
function refresh() { revalidatePath(path); revalidatePath('/training'); revalidatePath('/student-portfolio'); revalidatePath('/student-portfolio/[id]','page'); }
export async function saveStudentProject(form:FormData):Promise<{error:string}|void> {
  await requireAdmin();
  const id = form.get('id'); if (id !== null && id !== '' && !projectId(id)) return {error:'Invalid project ID.'};
  const parsed = validateStudentProject(form); if ('error' in parsed) return parsed;
  try {
    const db=adminDb(), col=db.collection(STUDENT_PROJECTS);
    if (projectId(id)) {
      const ref=col.doc(id);
      await db.runTransaction(async tx=>{const old=await tx.get(ref);if(!old.exists)throw Error('Project no longer exists');tx.update(ref,{...parsed.data,updatedAt:FieldValue.serverTimestamp()});});
    } else { await col.add({...parsed.data,createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()}); }
  } catch (error) { console.error('Student project save failed',error); return {error:'Could not save the project. No successful save was confirmed.'}; }
  refresh(); redirect(`${path}?saved=1`);
}
export async function removeStudentProject(form:FormData):Promise<void> {
  await requireAdmin(); const id=form.get('id'); if(!projectId(id)) redirect(`${path}?error=Invalid%20project`);
  const intent=form.get('intent'); if(intent!=='delete'&&intent!=='unpublish') redirect(`${path}?error=Invalid%20action`);
  try { const ref=adminDb().collection(STUDENT_PROJECTS).doc(id); if(intent==='delete')await ref.delete();else await ref.update({published:false,updatedAt:FieldValue.serverTimestamp()}); }
  catch (error) { console.error('Student project removal failed',error); redirect(`${path}?error=Could%20not%20complete%20the%20action`); }
  refresh();redirect(`${path}?saved=1`);
}
