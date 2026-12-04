'use server';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { iconAsset, isSocialId, isExtraSocial, MAX_ICON_BYTES, socialUrl, SOCIAL_IDS } from '@/lib/social-icon-policy';
const route='/admin/settings/social-icons';
export async function saveSocialIcon(form:FormData):Promise<void>{
  await requireAdmin();
  const id=form.get('id');if(!isSocialId(id))redirect(`${route}?error=invalid`);
  const order=Number(form.get('order'));if(!Number.isInteger(order)||order<1||order>SOCIAL_IDS.length)redirect(`${route}?error=invalid`);
  const rawUrl=String(form.get('url')??'').trim();const url=isExtraSocial(id)?socialUrl(rawUrl):'';
  if(isExtraSocial(id)&&rawUrl&&!url)redirect(`${route}?error=invalid`);
  const upload=form.get('asset');const reset=form.get('reset')==='1';let asset:string|undefined=reset?'':undefined;
  if(!reset&&upload&&typeof upload!=='string'&&upload.size){
    if(upload.size>MAX_ICON_BYTES)redirect(`${route}?error=file`);
    const parsed=iconAsset(Buffer.from(await upload.arrayBuffer()),upload.type);
    if(!parsed)redirect(`${route}?error=file`);asset=parsed;
  }
  try{await adminDb().collection('socialBrandIcons').doc(id).set({enabled:form.get('enabled')==='on',order,url,...(asset!==undefined?{asset}:{}),updatedAt:FieldValue.serverTimestamp()},{merge:true});}
  catch{redirect(`${route}?error=database`);}
  revalidatePath('/','layout');redirect(`${route}?saved=1`);
}
