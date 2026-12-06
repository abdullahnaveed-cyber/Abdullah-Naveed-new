import { adminDb, firebaseConfigured } from '@/lib/firebase-admin';
import { getPage } from '@/lib/pages';
import { STUDENT_PROJECTS, projectId, projectImage, readStudentProject, isPublicProject } from '@/lib/student-portfolio-policy';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
const noStore = {'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff'};
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  const missing=()=>new Response(null,{status:404,headers:noStore});
  if (!projectId(id)||!firebaseConfigured||(await getPage('training'))?.visible===false) return missing();
  try {
    const doc=await adminDb().collection(STUDENT_PROJECTS).doc(id).get(), data=doc.data();
    if(!data||!isPublicProject(readStudentProject(id,data))||!projectImage(data.image))return missing();
    const bytes=Buffer.from(data.image.slice('data:image/jpeg;base64,'.length),'base64');
    return new Response(new Uint8Array(bytes),{headers:{...noStore,'Content-Type':'image/jpeg','Content-Length':String(bytes.length)}});
  } catch { return missing(); }
}
