import { createHash } from 'node:crypto';
import { FieldValue, type Firestore, type Transaction } from 'firebase-admin/firestore';
import { mediaId, validateMedia } from './media-policy';
export const MEDIA_ASSETS='adminMediaAssets';
export const assetId=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
export const mediaDigest=(image:string)=>createHash('sha256').update(image,'utf8').digest('hex');
type ValidMedia=NonNullable<ReturnType<typeof validateMedia>>;
// The digest covers the canonical data URI, including MIME. Never trust a client-supplied digest.
async function ensureAsset(db:Firestore,tx:Transaction,data:ValidMedia){
 const hash=mediaDigest(data.image),ref=db.collection(MEDIA_ASSETS).doc(hash),existing=await tx.get(ref);
 if(existing.exists){if(existing.get('image')!==data.image)throw Error('Asset integrity conflict');}
 else tx.create(ref,{image:data.image,bytes:data.bytes,createdAt:FieldValue.serverTimestamp()});
 return hash;
}
// All callers must authenticate first. Asset collection has no public route.
export async function readLibraryImage(db:Firestore,id:string):Promise<ValidMedia|null>{
 if(!mediaId(id))return null;
 const raw=(await db.collection('adminMedia').doc(id).get()).data();if(!raw)return null;
 if(assetId(raw.assetHash)){
  const blob=(await db.collection(MEDIA_ASSETS).doc(raw.assetHash).get()).data();
  const data=validateMedia(raw.name,blob?.image);
  return data&&mediaDigest(data.image)===raw.assetHash?data:null;
 }
 return validateMedia(raw.name,raw.image);
}
export async function createLibraryAsset(db:Firestore,data:ValidMedia,alt:string){
 const valid=validateMedia(data.name,data.image);if(!valid)throw Error('Invalid image');
 const ref=db.collection('adminMedia').doc();
 await db.runTransaction(async tx=>{
  const assetHash=await ensureAsset(db,tx,valid);
  tx.create(ref,{name:valid.name,bytes:valid.bytes,alt,mime:valid.image.slice(5,valid.image.indexOf(';')),assetHash,createdAt:FieldValue.serverTimestamp()});
 });
 return ref.id;
}
export async function consolidateLibraryImage(db:Firestore,id:string){
 if(!mediaId(id))throw Error('Invalid image ID');
 const ref=db.collection('adminMedia').doc(id);
 return db.runTransaction(async tx=>{
  const raw=(await tx.get(ref)).data();if(!raw)throw Error('Missing image');
  if(assetId(raw.assetHash)){
   const existing=(await tx.get(db.collection(MEDIA_ASSETS).doc(raw.assetHash))).data();
   const valid=validateMedia(raw.name,existing?.image);
   if(!valid||mediaDigest(valid.image)!==raw.assetHash)throw Error('Invalid shared asset');
   return false;
  }
  const valid=validateMedia(raw.name,raw.image);if(!valid)throw Error('Invalid legacy image');
  const assetHash=await ensureAsset(db,tx,valid);
  tx.update(ref,{assetHash,bytes:valid.bytes,mime:valid.image.slice(5,valid.image.indexOf(';')),image:FieldValue.delete(),updatedAt:FieldValue.serverTimestamp()});
  return true;
 });
}
// No automatic blob deletion: retained assets may be referenced by another library entry.
