'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {parseCustomForm,validCustomId} from '@/lib/custom-automation-policy';
import {saveCustomWorkflow,removeCustomWorkflow,runCustomWorkflow,cloneCustomWorkflow} from '@/lib/custom-automation-store';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
const path='/admin/automation/builder';
export async function saveCustom(form:FormData){
  const actor=await requireAdmin(),config=parseCustomForm(form),id=form.get('id'),revision=form.get('revision');
  if(!config||(id!==null&&!validCustomId(id))||(id!==null&&(typeof revision!=='string'||revision.length>80)))redirect(`${path}?error=invalid`);
  try{await saveCustomWorkflow(id as string|null,typeof revision==='string'?revision:'',config,actor.uid);}catch{redirect(`${path}?error=save`);}
  revalidatePath(path);redirect(`${path}?saved=configuration`);
}
export async function deleteCustom(form:FormData){
  await requireAdmin();const id=form.get('id'),revision=form.get('revision');if(!validCustomId(id)||typeof revision!=='string'||revision.length>80)redirect(`${path}?error=invalid`);
  try{await removeCustomWorkflow(id,revision);}catch{redirect(`${path}?error=save`);}
  revalidatePath(path);redirect(`${path}?saved=removed`);
}
export async function runCustom(form:FormData){
  await requireAdmin();const id=form.get('id');if(!validCustomId(id))redirect(`${path}?error=invalid`);
  let result:string;try{result=await runCustomWorkflow(id,'manual');}catch{redirect(`${path}?error=run`);}
  revalidatePath(path);if(result==='configuration-changed')redirect(`${path}?error=save`);redirect(`${path}?saved=${encodeURIComponent(result)}`);
}

export async function duplicateCustom(form:FormData){
 const actor=await requireAdmin(),id=form.get('id');if(!validCustomId(id))redirect(`${path}?error=invalid`);
 try{await cloneCustomWorkflow(id,actor.uid);}catch{redirect(`${path}?error=save`);}
 revalidatePath(path);redirect(`${path}?saved=configuration`);
}
