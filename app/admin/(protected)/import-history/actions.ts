'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {rollbackImportBatch,ImportRollbackError} from '@/lib/import-batches';
import {validBatchId} from '@/lib/import-batch-policy';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function undoImport(form:FormData){
 const actor=await requireAdmin(),id=form.get('id');
 if(!validBatchId(id))redirect('/admin/import-history?error=Invalid%20batch');
 let result:{archived:number;restored:number};
 try{result=await rollbackImportBatch(adminDb(),id,actor.uid);}catch(e){
  const message=e instanceof ImportRollbackError?e.message:'Rollback could not be confirmed. Refresh and review the batch status.';
  redirect('/admin/import-history?error='+encodeURIComponent(message));
 }
 revalidatePath('/','layout');revalidatePath('/sitemap.xml');
 redirect('/admin/import-history?saved='+encodeURIComponent(`${result.archived} new records archived; ${result.restored} previous records restored as drafts.`));
}
