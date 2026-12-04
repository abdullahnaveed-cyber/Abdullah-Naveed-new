'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {FieldValue} from 'firebase-admin/firestore';
import {canReorder,MAX_ORDER_RECORDS,parseOrder,sortRecords,validReorder} from '@/lib/content-order-policy';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function saveOrder(form:FormData){
  await requireAdmin();
  const key=form.get('collection');if(!canReorder(key))redirect('/admin');
  const path=`/admin/content-tools/${key}/order`;
  const baseline=parseOrder(form.get('baseline')),next=parseOrder(form.get('order'));
  if(!baseline||!next)redirect(`${path}?error=invalid`);
  try {
    const db=adminDb();
    await db.runTransaction(async tx=>{
      const snap=await tx.get(db.collection(key).limit(MAX_ORDER_RECORDS+1));
      const current=sortRecords(snap.docs.map(doc=>({id:doc.id,order:doc.get('order')}))).map(r=>r.id);
      if(!validReorder(current,baseline,next))throw Error('Collection changed');
      const refs=new Map(snap.docs.map(doc=>[doc.id,doc]));
      next.forEach((id,index)=>{const doc=refs.get(id)!;if(doc.get('order')!==index)tx.update(doc.ref,{order:index,updatedAt:FieldValue.serverTimestamp()});});
    });
  }catch{redirect(`${path}?error=conflict`);}
  revalidatePath('/','layout');redirect(`/admin/content/${key}?saved=${encodeURIComponent('Display order saved.')}`);
}
