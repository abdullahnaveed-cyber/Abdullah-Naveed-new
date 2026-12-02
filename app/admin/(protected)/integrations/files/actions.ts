'use server';
import { requireAdmin } from '@/lib/admin-auth';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { storeVerificationFile, deleteVerificationFile, storeCalendarCredentials, deleteCalendarCredentials, encryptionConfigured, MAX_VERIFICATION_BYTES, MAX_CREDENTIAL_BYTES, type VerificationProvider } from '@/lib/integration-files';

const path = '/admin/integrations/files';
function success() { revalidatePath(path); redirect(path+'?saved=1'); }
function provider(fd: FormData): VerificationProvider | null { const p=fd.get('provider'); return p==='google'||p==='bing'?p:null; }
async function readFile(fd: FormData, max: number) {
  const file=fd.get('file');
  if (!file || typeof file==='string' || !file.size || file.size>max) throw new Error('Invalid upload');
  return {name:file.name,content:new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer())};
}
export async function uploadVerification(fd:FormData):Promise<{error?:string}|void> {
  await requireAdmin(); const p=provider(fd); if(!p)return {error:'Choose a supported verification provider.'};
  try { const {name,content}=await readFile(fd,MAX_VERIFICATION_BYTES); await storeVerificationFile(p,name,content); }
  catch {return {error:'Upload failed. Select the original Google or Bing verification file (max 16 KB); check Firebase configuration if the file is valid.'};}
  success();
}
export async function removeVerification(fd:FormData):Promise<{error?:string}|void> {
  await requireAdmin();const p=provider(fd);if(!p||fd.get('confirm')!=='on')return {error:'Confirm removal first.'};
  try { await deleteVerificationFile(p); }catch {return {error:'Could not remove the verification file.'};}success();
}
export async function uploadCalendarCredentials(fd:FormData):Promise<{error?:string}|void> {
  await requireAdmin();if(!encryptionConfigured())return {error:'Configure the server encryption key before uploading credentials.'};
  try {const {name,content}=await readFile(fd,MAX_CREDENTIAL_BYTES);if(!/\.json$/i.test(name))throw new Error('Expected JSON');await storeCalendarCredentials(content);}
  catch {return {error:'Upload failed. Use the original Google OAuth Web application JSON (max 64 KB). Service accounts and other JSON files are not supported.'};}success();
}
export async function removeCalendarCredentials(fd:FormData):Promise<{error?:string}|void> {
  await requireAdmin();if(fd.get('confirm')!=='on')return {error:'Confirm removal first.'};
  try {await deleteCalendarCredentials();}catch{return {error:'Could not remove stored credentials.'};}success();
}
