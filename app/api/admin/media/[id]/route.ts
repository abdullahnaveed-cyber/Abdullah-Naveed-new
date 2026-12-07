import {getAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {mediaId,validateMedia} from '@/lib/media-policy';
import {imageMime} from '@/lib/media-admin-policy';
export const dynamic='force-dynamic';
export const runtime='nodejs';
const headers={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','X-Robots-Tag':'noindex, nofollow'};
const unavailable=()=>new Response(null,{status:404,headers});
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 if(!mediaId(id)||!await getAdmin())return unavailable();
 try{
  const doc=await adminDb().collection('adminMedia').doc(id).get(),raw=doc.data();
  const image=raw&&validateMedia(raw.name,raw.image);
  if(!image)return unavailable();const mime=imageMime(image.image);if(!mime)return unavailable();
  const bytes=Buffer.from(image.image.slice(image.image.indexOf(',')+1),'base64');
  const download=new URL(req.url).searchParams.get('download')==='1';
  const extension=mime==='image/jpeg'?'jpg':mime.slice(6);
  return new Response(new Uint8Array(bytes),{headers:{...headers,'Content-Type':mime,'Content-Length':String(bytes.length),...(download?{'Content-Disposition':`attachment; filename="${id}.${extension}"`}:{})}});
 }catch{return unavailable();}
}
