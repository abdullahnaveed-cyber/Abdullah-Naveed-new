import {getAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {FieldPath} from 'firebase-admin/firestore';
import {canTransfer,exportRecord,MAX_TRANSFER_ROWS,MAX_TRANSFER_BYTES} from '@/lib/content-transfer';
import {NextResponse} from 'next/server';
export const dynamic='force-dynamic';
export const runtime='nodejs';
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
export async function GET(req:Request){
  if(!await getAdmin())return NextResponse.json({error:'Unauthorized'},{status:401,headers});
  const url=new URL(req.url),key=url.searchParams.get('collection'),after=url.searchParams.get('after');
  if(!canTransfer(key)||(after!==null&&!/^[A-Za-z0-9_-]{1,80}$/.test(after)))return NextResponse.json({error:'Invalid collection or cursor'},{status:400,headers});
  try{let q=adminDb().collection(key).orderBy(FieldPath.documentId());if(after)q=q.startAfter(after);
    const snap=await q.limit(MAX_TRANSFER_ROWS).get();
    const body=JSON.stringify({format:'website-content-v1',collection:key,records:snap.docs.map(doc=>exportRecord(key,doc.id,doc.data()))},null,2);
    if(Buffer.byteLength(body,'utf8')>MAX_TRANSFER_BYTES)return NextResponse.json({error:'Export exceeds the 1.8 MB import limit. Use the content backup tool for these records.'},{status:413,headers});
    return new Response(body,{headers:{...headers,'Content-Type':'application/json; charset=utf-8','Content-Disposition':`attachment; filename="${key}-draft-transfer.json"`}});
  }catch{return NextResponse.json({error:'Export unavailable'},{status:503,headers});}
}
