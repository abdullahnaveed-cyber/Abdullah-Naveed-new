'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {deliverOutbound,acknowledgeOutboundReview} from '@/lib/outbound-store';
import {validOutboundId} from '@/lib/outbound-policy';
import {redirect} from 'next/navigation';
export async function sendOutbound(form:FormData){await requireAdmin();const id=form.get('id');if(!validOutboundId(id))redirect('/admin/automation/outbox?result=blocked');let result='unavailable';try{result=await deliverOutbound(id);}catch{/* safe error */}redirect('/admin/automation/outbox?result='+encodeURIComponent(result));}

export async function reviewOutbound(form:FormData){const actor=await requireAdmin();const id=form.get('id');let ok=false;if(validOutboundId(id))try{ok=await acknowledgeOutboundReview(id,actor.uid);}catch{/* safe error */}redirect('/admin/automation/outbox?result='+(ok?'reviewed':'review-unavailable'));}
