'use server';
import {getWorkspaceIdentity} from '@/lib/admin-auth';
import {staffPermissions} from '@/lib/access-policy';
import {submitStaffDraft} from '@/lib/staff-drafts-store';
import {redirect} from 'next/navigation';
export async function proposeDraft(form:FormData){const identity=await getWorkspaceIdentity();if(!identity||!staffPermissions(identity.decoded.uid).editor)redirect('/admin/staff');try{await submitStaffDraft(identity.decoded.uid,form);}catch{redirect('/admin/staff/drafts?error=1');}redirect('/admin/staff/drafts?saved=1');}
