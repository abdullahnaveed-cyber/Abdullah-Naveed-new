import { adminDb, firebaseConfigured } from '@/lib/firebase-admin';
import { getPage } from '@/lib/pages';
import { STUDENT_PROJECTS, projectFields, projectId, isPublicProject, readStudentProject, type StudentProject } from './student-portfolio-policy';
export async function getPublicStudentProjects(): Promise<StudentProject[]> {
  if (!firebaseConfigured || (await getPage('training'))?.visible === false) return [];
  try {
    const snap = await adminDb().collection(STUDENT_PROJECTS).where('published','==',true).select(...projectFields).get();
    return snap.docs.map(d => readStudentProject(d.id,d.data())).filter(isPublicProject).sort((a,b)=>Number(b.featured)-Number(a.featured)||a.order-b.order||a.title.localeCompare(b.title)||a.id.localeCompare(b.id));
  } catch (error) { console.error('Student portfolio read failed',error); return []; }
}
export async function getPublicStudentProject(id: string): Promise<StudentProject | undefined> {
  if (!projectId(id) || !firebaseConfigured || (await getPage('training'))?.visible === false) return;
  try {
    const doc = await adminDb().collection(STUDENT_PROJECTS).doc(id).get();
    const data = doc.data(); if (!data) return;
    const p = readStudentProject(id,data); return isPublicProject(p) ? p : undefined;
  } catch (error) { console.error('Student project read failed',error); return undefined; }
}
