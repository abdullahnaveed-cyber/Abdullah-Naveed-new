'use server';
import {randomBytes} from 'node:crypto';
import {FieldValue} from 'firebase-admin/firestore';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {canDuplicate,draftCopy} from '@/lib/draft-copy';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function duplicateDraft(form:FormData){
 await requireAdmin();
 const key=form.get('collection'),id=form.get('id');
 if(!canDuplicate(key)||typeof id!=='string'||!/^[a-z0-9-]{1,80}$/.test(id))redirect('/admin');
 const path=`/admin/content/${key}`;
 const slug=`${id.slice(0,58).replace(/-+$/,'')}-copy-${randomBytes(5).toString('hex')}`;
 try{const db=adminDb(),col=db.collection(key),source=col.doc(id),dest=col.doc(slug);
 await db.runTransaction(async tx=>{const snap=await tx.get(source);if(!snap.exists)throw new Error('Missing record');const data=draftCopy(key,snap.data()??{},slug);tx.create(dest,{...data,createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});});}
 catch{redirect(`${path}?error=${encodeURIComponent('Could not duplicate this record.')}`);}
 revalidatePath(path);redirect(`${path}/${slug}?saved=${encodeURIComponent('Private draft copied. Review the content before publishing.')}`);
}
