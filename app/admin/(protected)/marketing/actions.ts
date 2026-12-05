'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {newsletterEmail} from '@/lib/newsletter-policy';
import {redirect} from 'next/navigation';
import {sendCampaignBatch,approveScheduledCampaign,cancelScheduledCampaign} from '@/lib/newsletter-campaign-store';
import {validCampaignId,validAudience} from '@/lib/newsletter-campaign-policy';
import {createHash} from 'node:crypto';
export async function suppressSubscriber(form:FormData){await requireAdmin();const email=newsletterEmail(form.get('email'));if(!email||form.get('confirmed')!=='on')redirect('/admin/marketing?error=1');const db=adminDb(),ref=db.collection('newsletterSubscribers').doc(createHash('sha256').update(email).digest('hex'));try{await db.runTransaction(async tx=>{if((await tx.get(ref)).exists)tx.update(ref,{status:'unsubscribed',unsubscribedAt:Date.now(),confirmHash:'',expiresAt:0});});}catch{redirect('/admin/marketing?error=1');}redirect('/admin/marketing?saved=1');}
export async function saveCampaignDraft(form:FormData){const actor=await requireAdmin(),subject=String(form.get('subject')??'').trim(),body=String(form.get('body')??'').trim(),audience=form.get('audience')??'all';if(!validAudience(audience)||!subject||subject.length>140||/[\r\n]/.test(subject)||!body||body.length>10000)redirect('/admin/marketing?error=1');try{await adminDb().collection('newsletterCampaignDrafts').add({subject,body,audience,status:'draft',createdAt:Date.now(),actor:actor.uid});}catch{redirect('/admin/marketing?error=1');}redirect('/admin/marketing?saved=1');}
export async function deleteCampaignDraft(form:FormData){await requireAdmin();const id=String(form.get('id')??'');if(!/^[A-Za-z0-9]{20}$/.test(id))redirect('/admin/marketing?error=1');const db=adminDb(),ref=db.collection('newsletterCampaignDrafts').doc(id);try{await db.runTransaction(async tx=>{if((await tx.get(ref)).data()?.status==='draft')tx.delete(ref);});}catch{redirect('/admin/marketing?error=1');}redirect('/admin/marketing?saved=1');}

export async function dispatchCampaign(form:FormData){await requireAdmin();const id=form.get('id');if(!validCampaignId(id)||form.get('confirmed')!=='on')redirect('/admin/marketing?error=1');let result='unavailable';try{result=await sendCampaignBatch(id);}catch{/* safe error */}redirect('/admin/marketing?campaign='+encodeURIComponent(result));}

export async function scheduleCampaign(form:FormData){const actor=await requireAdmin(),id=form.get('id');if(!validCampaignId(id)||form.get('confirmed')!=='on')redirect('/admin/marketing?error=1');let ok=false;try{ok=await approveScheduledCampaign(id,form.get('date'),form.get('time'),actor.uid);}catch{/* safe error */}redirect('/admin/marketing?'+(ok?'saved=1':'error=1'));}
export async function pauseCampaign(form:FormData){await requireAdmin();const id=form.get('id');if(!validCampaignId(id))redirect('/admin/marketing?error=1');let ok=false;try{ok=await cancelScheduledCampaign(id);}catch{/* safe error */}redirect('/admin/marketing?'+(ok?'saved=1':'error=1'));}
