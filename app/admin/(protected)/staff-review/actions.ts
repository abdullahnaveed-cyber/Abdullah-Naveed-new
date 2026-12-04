'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {validProposalId} from '@/lib/staff-drafts-policy';
import {reviewStaffDraft} from '@/lib/staff-drafts-store';
import {redirect} from 'next/navigation';
export async function reviewProposal(form:FormData){const actor=await requireAdmin(),id=form.get('id'),decision=form.get('decision');if(!validProposalId(id)||(decision!=='accept'&&decision!=='reject'))redirect('/admin/staff-review?error=1');try{await reviewStaffDraft(id,actor.uid,decision);}catch{redirect('/admin/staff-review?error=1');}redirect('/admin/staff-review?saved=1');}
