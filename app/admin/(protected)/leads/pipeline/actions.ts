'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {validateLeadStage} from '@/lib/lead-crm';
import {moveLeadStage} from '@/lib/lead-pipeline';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
export async function changeStage(form:FormData){
 const admin=await requireAdmin(),parsed=validateLeadStage(form);let result='invalid';
 if(parsed){try{result=await moveLeadStage(parsed,admin.uid);}catch{result='error';}}
 revalidatePath('/admin/leads');revalidatePath('/admin/leads/pipeline');revalidatePath('/admin');
 redirect(`/admin/leads/pipeline?result=${encodeURIComponent(result)}`);
}
