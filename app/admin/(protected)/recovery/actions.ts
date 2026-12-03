'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {recoverable,recoveryId,restoreArchived,restoreVersion} from '@/lib/content-recovery';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function recoverContent(form:FormData){
 const admin=await requireAdmin(),key=form.get('collection'),id=form.get('id'),version=form.get('version');
 if(!recoverable(key)||!recoveryId(id))redirect('/admin/recovery?error=1');
 try{if(typeof version==='string'&&version)await restoreVersion(key,id,version,admin.uid);else await restoreArchived(key,id,admin.uid);}catch{redirect('/admin/recovery?error=1');}
 revalidatePath('/','layout');redirect(`/admin/content/${key}/${id}?saved=${encodeURIComponent('Restored as a private draft. Review before publishing.')}`);
}
