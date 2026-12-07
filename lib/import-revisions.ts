import { FieldValue, type Firestore, type Transaction } from 'firebase-admin/firestore';
// Save the previous complete record in the existing private history store. Keep writes
// bounded to leave headroom for the Firestore 10 MiB transaction request limit.
export class ImportRevisionLimit extends Error {}
export function importRevisionWriter(db:Firestore,tx:Transaction,collection:'courses'|'services',actor:string){
  let total=0;
  return (id:string,snapshot:Record<string,unknown>)=>{
    if(!/^[A-Za-z0-9_-]{1,80}$/.test(id)||!actor)throw new ImportRevisionLimit('A matching record cannot be archived safely. Review its ID.');
    const bytes=Buffer.byteLength(JSON.stringify(snapshot),'utf8');total+=bytes;
    if(bytes>800_000||total>6_000_000)throw new ImportRevisionLimit('The revision backup would be too large. Split this spreadsheet into smaller imports or reduce oversized images. No records were changed.');
    const ref=db.collection('contentHistory').doc(`${collection}--${id}`).collection('versions').doc();
    tx.create(ref,{snapshot,actor,reason:'bulk-import',createdAt:FieldValue.serverTimestamp()});
    return ref.id;
  };
}
