import 'server-only';
import {createHash,randomUUID} from 'node:crypto';
import {FieldPath} from 'firebase-admin/firestore';
import {adminDb,firebaseConfigured} from './firebase-admin';
import {getIntegrationOptions} from './integrations';
import {enabled} from './integration-config';
import {campaignConfig,validCampaignId,validSubscriberId,validUnsubscribeToken,unsubscribeToken,checkUnsubscribeToken} from './newsletter-campaign-policy';
import {newsletterEmail} from './newsletter-policy';
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
export async function unsubscribeCampaign(token:string){const secret=process.env.NEWSLETTER_CAMPAIGN_SECRET??'';if(!firebaseConfigured||process.env.VERCEL_ENV==='preview'||!validUnsubscribeToken(token))return false;const ref=adminDb().collection('newsletterSubscribers').doc(token.split('.')[0]);return adminDb().runTransaction(async tx=>{const data=(await tx.get(ref)).data();if(!data||!checkUnsubscribeToken(token,data.unsubscribeHash,secret))return false;tx.update(ref,{status:'unsubscribed',unsubscribedAt:Date.now(),confirmHash:'',expiresAt:0});return true;});}
// Admin deliberately starts/continues a maximum-three-recipient batch. No automatic campaign send on deployment.
export async function sendCampaignBatch(id:string,now=Date.now()){
 const config=campaignConfig();if(!config||!firebaseConfigured||!validCampaignId(id)||!enabled(await getIntegrationOptions(),'email'))return 'disabled';
 const db=adminDb(),campaign=db.collection('newsletterCampaignDrafts').doc(id),claim=randomUUID(),fingerprint=digest(JSON.stringify([config.from,config.address,config.origin,config.secret]));
 const run=await db.runTransaction(async tx=>{const d=(await tx.get(campaign)).data();if(!d||!['draft','running'].includes(d.status)||typeof d.subject!=='string'||!d.subject.trim()||d.subject.length>140||/[\r\n]/.test(d.subject)||typeof d.body!=='string'||!d.body.trim()||d.body.length>10000)return null;
 if(d.status==='running'&&(d.senderFingerprint!==fingerprint||typeof d.cutoff!=='number'||!Number.isFinite(d.cutoff)))return null;
 if(typeof d.leaseUntil==='number'&&d.leaseUntil>now)return null;
 const cutoff=d.status==='draft'?now:Number(d.cutoff),cursor=validSubscriberId(d.cursor)?d.cursor:'';
 tx.update(campaign,{status:'running',cutoff,senderFingerprint:fingerprint,claim,leaseUntil:now+120000});return {subject:d.subject as string,body:d.body as string,cutoff,cursor};});
 if(!run)return 'blocked';
 let cursor=run.cursor;
 try{
  const col=db.collection('newsletterSubscribers'),base=col.where('status','==','active').orderBy(FieldPath.documentId());
  const batch=await (cursor?base.startAfter(cursor):base).limit(3).get();
  for(const row of batch.docs){const subscriberId=row.id;if(!validSubscriberId(subscriberId)){throw Error('Invalid subscriber record');}const delivery=campaign.collection('deliveries').doc(subscriberId),subscriber=col.doc(subscriberId);
   const recipient=await db.runTransaction(async tx=>{const [c,s,prior]=await Promise.all([tx.get(campaign),tx.get(subscriber),tx.get(delivery)]),d=s.data();if(c.data()?.claim!==claim||c.data()?.status!=='running')throw Error('Campaign changed');if(prior.exists||!d||d.status!=='active'||typeof d.confirmedAt!=='number'||d.confirmedAt>run.cutoff||!validSubscriberId(d.unsubscribeHash)||typeof d.email!=='string'||newsletterEmail(d.email)!==d.email)return null;
   tx.create(delivery,{state:'sending',createdAt:Date.now()});return {email:d.email as string,version:d.unsubscribeHash as string};});
   if(recipient){let state='needs-review',providerStatus=0;try{const latest=(await subscriber.get()).data();if(latest?.status!=='active'||latest.unsubscribeHash!==recipient.version){state='suppressed';}else{
    const token=unsubscribeToken(subscriberId,recipient.version,config.secret),url=`${config.origin}/api/newsletter/unsubscribe?token=${token}`;
    const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${config.key}`,'Content-Type':'application/json','Idempotency-Key':`newsletter/${id}/${subscriberId}`},body:JSON.stringify({from:config.from,to:recipient.email,subject:run.subject,text:`${run.body}\n\n${config.address}\nUnsubscribe: ${url}`,headers:{'List-Unsubscribe':`<${url}>`,'List-Unsubscribe-Post':'List-Unsubscribe=One-Click'}}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(7000)});providerStatus=response.status;if(response.ok){const b=await response.json();state=typeof b?.id==='string'&&b.id?'accepted':'needs-review';}else state=providerStatus>=400&&providerStatus<500?'failed':'needs-review';
   }}catch{/* unknown delivery is never sent again automatically */}
   await db.runTransaction(async tx=>{if((await tx.get(delivery)).data()?.state==='sending')tx.update(delivery,{state,providerStatus,finishedAt:Date.now()});});}
   cursor=subscriberId;
  }
  await db.runTransaction(async tx=>{if((await tx.get(campaign)).data()?.claim===claim)tx.update(campaign,{cursor,status:batch.size<3?'complete':'running',leaseUntil:0,claim:'',updatedAt:Date.now()});});return batch.size<3?'complete':'batch-complete';
 }catch{await db.runTransaction(async tx=>{if((await tx.get(campaign)).data()?.claim===claim)tx.update(campaign,{cursor,leaseUntil:0,claim:'',updatedAt:Date.now()});}).catch(()=>{});return 'unavailable';}
}
