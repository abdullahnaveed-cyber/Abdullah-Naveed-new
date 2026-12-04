import { cache } from 'react';
import { adminDb, firebaseConfigured } from './firebase-admin';
import { isSocialId, readSocialConfig, type SocialIconSettings } from './social-icon-policy';
export const readSocialIcons=cache(async (strict=false):Promise<SocialIconSettings>=>{
  if(!firebaseConfigured){if(strict)throw Error('Firebase is not configured');return {};}
  try {
    const snapshot=await adminDb().collection('socialBrandIcons').limit(8).get();
    const result:SocialIconSettings={};
    for(const doc of snapshot.docs){if(isSocialId(doc.id))result[doc.id]=readSocialConfig(doc.id,doc.data());}
    return result;
  }catch(e){if(strict)throw e;return {};}
});
