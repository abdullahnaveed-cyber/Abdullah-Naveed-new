"use client";
import { useEffect,useRef } from 'react';
import { usePathname } from 'next/navigation';
import { readPreferences } from '@/lib/tracking-consent';
import { trackEvent,type SiteEvent } from '@/lib/track-event';
const allowed=new Set<SiteEvent>(['book_call_click','view_course','course_enquiry','generate_lead','whatsapp_click','download_cv','guide_request','event_invitation','view_case_study','view_article','newsletter_signup','appointment_requested','enrollment_requested']);
export function TrackingEvents({gtm,ga4,meta}:{gtm:boolean;ga4:boolean;meta:boolean}){
 const path=usePathname();const last=useRef('');
 useEffect(()=>{
  function emit(e:Event){const name=(e as CustomEvent<SiteEvent>).detail;if(!allowed.has(name)||location.pathname.startsWith('/admin'))return;const c=readPreferences();if(!c)return;
   const w=window as unknown as {dataLayer?:unknown[];gtag?:(...args:unknown[])=>void;fbq?:(...args:unknown[])=>void};
   if(gtm&&c.analytics&&c.marketing){(w.dataLayer??=[]).push({event:name});}else if(ga4&&c.analytics){w.gtag?.('event',name);}
   if(meta&&c.marketing&&w.fbq){if(['generate_lead','course_enquiry','event_invitation','appointment_requested','enrollment_requested'].includes(name))w.fbq('track','Lead',{source:name});else w.fbq('trackCustom',name);}
  }
  function click(e:MouseEvent){const el=(e.target as Element|null)?.closest?.('a,button');if(!el)return;const href=el.getAttribute('href')??'',cta=el.getAttribute('data-cta')??'';if(href==='/api/cv')trackEvent('download_cv');else if(cta==='whatsapp-float'||/https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href))trackEvent('whatsapp_click');else if(/book.call|contact-call/i.test(cta)||/^\/contact(?:\?[^#]*)?#book$/.test(href)||href==='#book')trackEvent('book_call_click');}
  window.addEventListener('site-tracking-event',emit);document.addEventListener('click',click);return()=>{window.removeEventListener('site-tracking-event',emit);document.removeEventListener('click',click);};
 },[gtm,ga4,meta]);
 useEffect(()=>{if(!gtm&&!ga4&&!meta)return;if(last.current===path)return;last.current=path;const name=path?.startsWith('/training/')?'view_course':path?.startsWith('/work-with-me/')?'view_case_study':path?.startsWith('/blog/')?'view_article':null;if(name)trackEvent(name);},[path,gtm,ga4,meta]);
 return null;
}
