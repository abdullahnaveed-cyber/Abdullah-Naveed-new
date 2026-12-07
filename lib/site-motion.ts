import { cache } from 'react';
import { adminDb, firebaseConfigured } from '@/lib/firebase-admin';
import { defaultSiteMotion, normalizeSiteMotion, type SiteMotionSettings } from './site-motion-policy';
export const SITE_MOTION_DOC='siteMotion';
export const readSiteMotion=cache(async():Promise<SiteMotionSettings>=>{
  if(!firebaseConfigured)return {...defaultSiteMotion};
  try{return normalizeSiteMotion((await adminDb().collection('settings').doc(SITE_MOTION_DOC).get()).data());}
  catch(error){console.error('Site motion settings unavailable',error);return {...defaultSiteMotion,enabled:false};}
});
