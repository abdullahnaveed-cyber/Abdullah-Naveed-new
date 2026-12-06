'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {applyIconEdit,parseIconForm,readStudio} from '@/lib/icon-studio-policy';
const route='/admin/settings/icons';
export async function saveIconStudio(form:FormData):Promise<void>{
 await requireAdmin();const edit=parseIconForm(form);if(!edit)redirect(`${route}?error=invalid`);
 const returnTo=`${route}?scope=${edit.scope}${edit.page?'&page='+encodeURIComponent(edit.page):''}${edit.key?'&key='+encodeURIComponent(edit.key):''}`;
 try{const db=adminDb(),ref=db.collection('settings').doc('iconStudio');await db.runTransaction(async tx=>{const snapshot=await tx.get(ref);tx.set(ref,applyIconEdit(readStudio(snapshot.data()),edit));});}
 catch{redirect(`${returnTo}&error=database`);}revalidatePath('/','layout');redirect(`${returnTo}&saved=1`);
}
