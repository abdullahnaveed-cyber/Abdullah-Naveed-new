import { randomUUID } from 'node:crypto';
import { adminDb, firebaseConfigured } from '@/lib/firebase-admin';
import { GEO_PAGES, type GeoKey, type GeoContent, publicGeo, publicGeoChanged, pendingRevision } from './geo-policy';
const COLLECTION='geoPageContent';
export async function getGeoRecord(key:GeoKey):Promise<Record<string,unknown>> {
  if(!firebaseConfigured)throw Error('Firebase unavailable.');
  return (await adminDb().collection(COLLECTION).doc(key).get()).data()??{};
}
export async function getPublicGeo(key:GeoKey) {
  try{const content=publicGeo(await getGeoRecord(key));if(!content)return null;if(key!=='home'&&(await adminDb().collection('pages').doc(key).get()).data()?.visible===false)return null;return content;}catch{return null;}
}
export async function saveGeoRecord(key:GeoKey, data:GeoContent) {
  const db=adminDb(),ref=db.collection(COLLECTION).doc(key);
  const revision=randomUUID();
  await db.runTransaction(async tx=>{
    const old=(await tx.get(ref)).data()??{};
    const changed=publicGeoChanged(old,data);
    tx.set(ref,{...data,updatedAt:Date.now(),...(changed?{notificationRevision:revision,notificationStatus:'pending',notificationUpdatedAt:Date.now()}: {})},{merge:true});
  });
}
export async function pendingGeoRecords() {
  const records=await Promise.all(GEO_PAGES.map(async ([key,,path])=>({key,path,raw:await getGeoRecord(key)})));
  return records.flatMap(r=>{const revision=pendingRevision(r.raw);return revision?[{key:r.key,path:r.path,revision}]:[];});
}
export type PendingGeo = Awaited<ReturnType<typeof pendingGeoRecords>>[number];
export async function markGeoNotification(item:PendingGeo,status:string,accepted:boolean) {
  const db=adminDb(),ref=db.collection(COLLECTION).doc(item.key);
  await db.runTransaction(async tx=>{
    const old=(await tx.get(ref)).data()??{};
    if(pendingRevision(old)!==item.revision)return; // never acknowledge a newer concurrent edit
    tx.set(ref,{notificationStatus:status,notificationUpdatedAt:Date.now(),...(accepted?{notifiedRevision:item.revision}:{})},{merge:true});
  });
}
