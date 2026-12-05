import 'server-only';
import {adminDb} from './firebase-admin';
import {validCampaignId,validSubscriberId} from './newsletter-campaign-policy';
import {eventKinds,type EventKind} from './newsletter-event-policy';
// Only correlate an already-recorded newsletter send. Do not retain provider payload, addresses, URLs or IPs.
export async function recordNewsletterEvent(key:string,kind:EventKind){
 if(!validSubscriberId(key)||!eventKinds.includes(kind))return 'ignored';
 const db=adminDb(),mapping=db.collection('newsletterProviderMessages').doc(key);
 return db.runTransaction(async tx=>{
  const m=(await tx.get(mapping)).data();if(!m)return 'unmatched';
  if(!validCampaignId(m.campaignId)||!validSubscriberId(m.subscriberId))return 'ignored';
  const ref=db.collection('newsletterCampaignDrafts').doc(m.campaignId).collection('deliveries').doc(m.subscriberId),d=(await tx.get(ref)).data();
  if(!d||d.state!=='accepted'||d.providerKey!==key)return 'ignored';
  const field=`event_${kind}`;if(d[field]===true)return 'duplicate';
  tx.update(ref,{[field]:true});return 'recorded';
 });
}
