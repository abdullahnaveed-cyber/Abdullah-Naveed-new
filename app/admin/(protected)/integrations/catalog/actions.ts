'use server';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { pluginRequestName } from '@/lib/app-catalog';
import { createHash } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
const path='/admin/integrations/catalog';
export async function requestIntegration(fd:FormData):Promise<{error?:string}|void>{
 await requireAdmin();const name=pluginRequestName(fd.get('name'));
 if(!name)return {error:'Enter a valid app name (2–100 characters). Do not enter credentials.'};
 const id=createHash('sha256').update(name.toLowerCase()).digest('hex');
 try{const ref=adminDb().collection('integrationRequests').doc(id);await adminDb().runTransaction(async tx=>{const existing=await tx.get(ref);if(!existing.exists)tx.set(ref,{name,createdAt:Date.now()});});}catch{return {error:'Could not save the request. Check the database connection.'};}
 revalidatePath(path);redirect(path+'?saved=1&q='+encodeURIComponent(name));
}
