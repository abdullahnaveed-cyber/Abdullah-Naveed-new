import 'server-only';
import {FieldValue} from 'firebase-admin/firestore';
import {adminDb} from './firebase-admin';
import {draftProposal,validProposalId} from './staff-drafts-policy';
import {staffPermissions} from './access-policy';
import {auditContent} from './admin-audit';
export async function submitStaffDraft(actor:string,form:FormData){const data=draftProposal(form);if(!staffPermissions(actor).editor||!data)throw Error('Invalid proposal');const db=adminDb(),ref=db.collection('staffDraftProposals').doc(),quota=db.collection('staffDraftQuotas').doc(actor),day=new Date().toISOString().slice(0,10);await db.runTransaction(async tx=>{const d=(await tx.get(quota)).data(),count=d?.day===day&&typeof d.count==='number'?d.count:0;if(count>=10)throw Error('Daily limit');tx.set(quota,{day,count:count+1});tx.create(ref,{...data,actor,status:'pending',createdAt:FieldValue.serverTimestamp()});});}
export async function reviewStaffDraft(id:string,actor:string,decision:'accept'|'reject'){
 if(!validProposalId(id)||!actor||!['accept','reject'].includes(decision))throw Error('Invalid review');const db=adminDb(),ref=db.collection('staffDraftProposals').doc(id);
 return db.runTransaction(async tx=>{const raw=(await tx.get(ref)).data();if(!raw||raw.status!=='pending')throw Error('Proposal no longer pending');if(decision==='accept'){
 const form=new FormData();for(const k of ['title','description','category','date','content'])form.set(k,typeof raw[k]==='string'?raw[k]:'');const data=draftProposal(form);if(!data)throw Error('Malformed draft');const post=db.collection('posts').doc(data.slug);if((await tx.get(post)).exists)throw Error('Post slug already exists');tx.create(post,{...data,createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});tx.update(ref,{status:'accepted',postSlug:data.slug,reviewedBy:actor,reviewedAt:FieldValue.serverTimestamp()});
 }else tx.update(ref,{status:'rejected',reviewedBy:actor,reviewedAt:FieldValue.serverTimestamp()});auditContent(tx,actor,'staff-proposal-reviewed','posts');});
}
