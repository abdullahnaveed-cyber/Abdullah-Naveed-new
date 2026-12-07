import {adminDb,firebaseConfigured} from '@/lib/firebase-admin';
import {courseRecordId,publicCourseVisible,decodeCourseImage} from '@/lib/course-image-policy';
export const dynamic='force-dynamic';
export const runtime='nodejs';
const headers={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'};
const missing=()=>new Response(null,{status:404,headers});
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;if(!courseRecordId(id)||!firebaseConfigured)return missing();
 try{
  const doc=await adminDb().collection('courses').doc(id).get(),d=doc.data();
  if(!d||!publicCourseVisible(d)||typeof d.title!=='string'||!d.title.trim())return missing();
  const image=decodeCourseImage(d.image);if(!image)return missing();
  return new Response(new Uint8Array(image.bytes),{headers:{...headers,'Content-Type':image.mime,'Content-Length':String(image.bytes.length)}});
 }catch{return missing();}
}
