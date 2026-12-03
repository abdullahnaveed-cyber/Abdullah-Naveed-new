import { adminDb, firebaseConfigured } from '@/lib/firebase-admin';
import { readPublicEntity } from '@/lib/discovery-policy';
export async function getPublicEntity(strict=false) {
  try { if(!firebaseConfigured)throw Error('Database unavailable');return readPublicEntity((await adminDb().collection('settings').doc('publicEntity').get()).data()); }
  catch(error){if(strict)throw error;return readPublicEntity();}
}
