"use client";
import { useEffect,useState } from 'react';
import { readPreferences,type Preferences } from '@/lib/tracking-consent';
import { Tracking } from './Tracking';
import { TrackingEvents } from './TrackingEvents';
export function ConsentTracking({gtmId,ga4Id,metaPixelId,clarityId=''}:{gtmId:string;ga4Id:string;metaPixelId:string;clarityId?:string}){
 const [consent,setConsent]=useState<Preferences|null>(null);
 useEffect(()=>{const check=()=>setConsent(readPreferences());check();window.addEventListener('consent-change',check);return()=>window.removeEventListener('consent-change',check);},[]);
 const gtm=consent?.analytics&&consent.marketing?gtmId:'';
 const ga=consent?.analytics?ga4Id:'',meta=consent?.marketing?metaPixelId:'',clarity=consent?.analytics?clarityId:'';
 return <><Tracking gtmId={gtm} ga4Id={ga} metaPixelId={meta} clarityId={clarity} marketingConsent={!!consent?.marketing}/><TrackingEvents gtm={!!gtm} ga4={!!ga} meta={!!meta}/></>;
}
