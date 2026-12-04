import { FieldPath } from 'firebase-admin/firestore';
import { adminDb } from './firebase-admin';
import { recoverable, type RecoveryCollection } from './content-recovery-policy';
export const BACKUP_LIMIT=5;
export const BACKUP_MAX_BYTES=2_800_000;
// Backup scope is restricted to the seven existing recoverable content collections.
// JSON representation is for inspection/manual recovery; it is not a native Firestore restore file.
export async function contentBackup(key: RecoveryCollection, after: string | null) {
  if(!recoverable(key)) throw Error('Unsupported backup collection');
  let q=adminDb().collection(key).orderBy(FieldPath.documentId());
  if(after!==null) q=q.startAfter(after);
  const snap=await q.limit(BACKUP_LIMIT+1).get();
  const records: {id:string;data:Record<string,unknown>}[]=[];
  let body='';
  for(const doc of snap.docs.slice(0,BACKUP_LIMIT)) {
    const candidate=[...records,{id:doc.id,data:doc.data()}];
    const next=candidate.length<snap.docs.length?doc.id:null;
    const json=JSON.stringify({format:'website-content-backup-v1',collection:key,exportedAt:new Date().toISOString(),after,next,records:candidate});
    if(Buffer.byteLength(json,'utf8')>BACKUP_MAX_BYTES) break;
    records.push(candidate[candidate.length-1]); body=json;
  }
  if(snap.docs.length&&!records.length) throw Error('Record exceeds backup size limit');
  const next=records.length<snap.docs.length?records[records.length-1].id:null;
  return {body:body||JSON.stringify({format:'website-content-backup-v1',collection:key,exportedAt:new Date().toISOString(),after,next:null,records:[]}), next, count:records.length};
}
