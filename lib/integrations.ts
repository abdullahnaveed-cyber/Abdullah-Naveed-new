import { cache } from 'react';
import { adminDb, firebaseConfigured } from './firebase-admin';
import { defaults, normalizeOptions, type IntegrationId } from './integration-config';
export const getIntegrationOptions = cache(async () => {
 if(!firebaseConfigured) return defaults;
 try {return normalizeOptions((await adminDb().collection('settings').doc('integrations').get()).data()??{});}
 catch {console.error('Integration settings read failed');return {...defaults,enabled:{gtm:false,ga4:false,meta:false,clarity:false,chat:false,blog:false}};}
});
export async function integrationLog(id:IntegrationId, action:string, result:string) {
 if(!firebaseConfigured)return;
 try {await adminDb().collection('integrationLogs').add({integration:id,action,result:result.slice(0,180),at:Date.now()});}catch {console.error('Integration log write failed');}
}
export async function recentIntegrationLogs(){
 try {const rows=await adminDb().collection('integrationLogs').orderBy('at','desc').limit(30).get();return rows.docs.map(d=>({id:d.id,...d.data()} as {id:string;integration:string;action:string;result:string;at:number}));}catch{return [];}
}
