'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {FieldValue} from 'firebase-admin/firestore';
import {canTransfer,parseTransfer,MAX_TRANSFER_BYTES} from '@/lib/content-transfer';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function importContent(form:FormData){
  await requireAdmin();const key=form.get('collection');if(!canTransfer(key))redirect('/admin');
  const path=`/admin/content-tools/${key}/transfer`;const file=form.get('file');
  if(!(file instanceof File)||file.size>MAX_TRANSFER_BYTES||!file.size)redirect(`${path}?error=${encodeURIComponent('Select a JSON file up to 1.8 MB.')}`);
  const parsed=parseTransfer(key,await file.text());if(parsed.error)redirect(`${path}?error=${encodeURIComponent(parsed.error)}`);
  try{const db=adminDb();await db.runTransaction(async tx=>{
    const targets=parsed.rows.map(r=>db.collection(key).doc(String(r.slug)));
    const trash=parsed.rows.map(r=>db.collection('contentTrash').doc(`${key}--${r.slug}`));
    const found=await tx.getAll(...targets,...trash);if(found.some(doc=>doc.exists))throw Error('Slug exists or archived');
    for(const [i,ref] of targets.entries())tx.create(ref,{...parsed.rows[i],createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});
  });}catch{redirect(`${path}?error=${encodeURIComponent('Import canceled. Check for existing or archived slugs and database connectivity. No partial import was made.')}`);}
  revalidatePath('/','layout');redirect(`/admin/content/${key}?saved=${encodeURIComponent(`${parsed.rows.length} private drafts imported. Review before publishing.`)}`);
}
