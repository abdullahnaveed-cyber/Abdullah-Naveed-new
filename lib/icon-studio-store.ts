import {cache} from 'react';
import {adminDb,firebaseConfigured} from './firebase-admin';
import {defaultStudio,readStudio,type IconStudioSettings} from './icon-studio-policy';
export const readIconStudio=cache(async(strict=false):Promise<IconStudioSettings>=>{
 if(!firebaseConfigured){if(strict)throw Error('Firebase is not configured');return defaultStudio();}
 try{return readStudio((await adminDb().collection('settings').doc('iconStudio').get()).data());}catch(e){if(strict)throw e;return defaultStudio();}
});
