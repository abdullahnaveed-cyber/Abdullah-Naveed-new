'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import type { SiteMotionSettings } from '@/lib/site-motion-policy';

// Never hide server-rendered content or animate modal/menu/form controls.
const excluded='[data-motion-ignore], [data-ui-admin], dialog, form, nav, [role="dialog"], [role="alert"], #testimonials, #client-feedback, [class*="testimonial-marquee"], .footer-marquee-window, .public-hero, .site-page-hero, [aria-hidden="true"], [hidden], [inert]';
const candidates='h2, [data-motion-reveal], article, li, figure, [class*="rounded-panel"], [class*="rounded-card"]';
const heroCandidates='.public-hero-greeting, .public-hero-heading h1, .public-hero-intro, .public-hero-portrait, .public-hero-roles, .site-page-hero-eyebrow, .site-page-hero-intro, .site-page-hero-actions, .site-page-hero-panel, h1';
function isCard(el:HTMLElement){
  if(el.matches('[data-motion-reveal]'))return true;
  if(el.matches('article'))return !el.querySelector('section, article') && el.querySelectorAll('h2').length<=1;
  if(el.matches('figure'))return true;
  if(el.tagName==='LI')return !!el.querySelector('h2,h3,h4,blockquote,img')&&!!el.parentElement?.matches('ul,ol');
  return !!el.querySelector('h2,h3,h4');
}
function eligible(el:HTMLElement){
  if(el.closest(excluded)||el.querySelector('iframe,video,[data-motion-ignore],form,dialog[open]'))return false;
  if(el.matches('h2'))return true;
  return isCard(el);
}
export function SiteMotion({settings}:{settings:SiteMotionSettings}){
  const pathname=usePathname();
  const {enabled,hero,reveal,stagger,hover,preset,speed}=settings;
  useEffect(()=>{
    const root=document.getElementById('main');
    if(!root||!enabled||!pathname||pathname==='/admin'||pathname.startsWith('/admin/')||root.querySelector('[data-ui-admin]'))return;
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const observed=new Set<HTMLElement>();
    const seen=new WeakSet<HTMLElement>();
    const touched=new Set<HTMLElement>();
    let io:IntersectionObserver|undefined,mo:MutationObserver|undefined,frame=0;
    function finished(event:AnimationEvent){
      if(!['site-content-enter','site-hero-enter','site-heading-enter','site-portrait-enter','site-project-enter'].includes(event.animationName))return;
      const el=event.target;
      if(el instanceof HTMLElement&&touched.has(el)){el.removeAttribute('data-site-enter');el.removeAttribute('data-motion-variant');el.style.removeProperty('--site-motion-delay');if(!el.hasAttribute('data-site-card'))touched.delete(el);}
    }
    function mark(el:HTMLElement,kind:'hero'|'reveal',delay=0){
      if(seen.has(el))return;
      seen.add(el);touched.add(el);
      el.style.setProperty('--site-motion-delay',`${delay}ms`);
      el.setAttribute('data-site-enter',kind);
      el.setAttribute('data-motion-variant',el.matches('.public-hero-portrait,.site-page-hero-panel')?'media':el.matches('h1,h2')?'heading':el.matches('figure')?'project':'card');
    }
    function scan(){
      if(!root||media.matches)return;
      // Animate the portrait wrapper, not the image's saved zoom/position; preserve all hero layers.
      if(hero&&window.scrollY<100){
        let index=0;
        for(const el of root.querySelectorAll<HTMLElement>(heroCandidates)){
          if(index>=8)break;
          if(seen.has(el)||el.closest('dialog,form,nav,[aria-hidden="true"],[data-motion-ignore],#testimonials,#client-feedback')||el.closest('.public-hero')&&!el.matches('.public-hero-greeting,.public-hero-intro,.public-hero-heading h1,.public-hero-portrait,.public-hero-roles'))continue;
          const rect=el.getBoundingClientRect();
          if(rect.width===0||rect.height===0||rect.top<0||rect.top>window.innerHeight*.95)continue;
          mark(el,'hero',stagger?Math.min(index,5)*85:0);index++;
        }
      }
      const elements=Array.from(root.querySelectorAll<HTMLElement>(candidates)).filter(eligible);
      const cards=new Set(elements.filter(el=>!el.matches('h2')));
      for(const el of elements){
        // Pick the outermost card so its children do not double-animate.
        let parent=el.parentElement, nested=false;
        while(parent&&parent!==root){if(cards.has(parent)){nested=true;break;}parent=parent.parentElement;}
        if(nested)continue;
        if(hover&&cards.has(el)&&!el.matches('figure')&&!el.hasAttribute('data-site-card')&&!el.querySelector('form,dialog[open],video,iframe')){el.setAttribute('data-site-card','true');touched.add(el);}
        if(!reveal||!io||seen.has(el)||observed.has(el))continue;
        const rect=el.getBoundingClientRect();
        if(!rect.width||!rect.height)continue;
        // Never replay items already scrolled past; visible and near-viewport cards can enter once.
        if(rect.bottom<=0){seen.add(el);continue;}
        observed.add(el);io.observe(el);
      }
    }
    function stop(){
      io?.disconnect();mo?.disconnect();cancelAnimationFrame(frame);frame=0;observed.clear();root!.removeAttribute('data-site-motion-active');
      for(const el of touched){el.removeAttribute('data-site-enter');el.removeAttribute('data-motion-variant');el.removeAttribute('data-site-card');el.style.removeProperty('--site-motion-delay');}
      touched.clear();
    }
    function start(){
      stop();if(media.matches)return;
      root!.setAttribute('data-site-motion-active','true');
      if('IntersectionObserver' in window){io=new IntersectionObserver(entries=>{
        let count=0;
        const ordered=[...entries].sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top||a.boundingClientRect.left-b.boundingClientRect.left);
        for(const entry of ordered){if(!entry.isIntersecting)continue;const el=entry.target as HTMLElement;io?.unobserve(el);observed.delete(el);if(eligible(el))mark(el,'reveal',stagger?Math.min(count++,4)*90:0);}
      },{threshold:0,rootMargin:'0px 0px 12px 0px'});}
      scan();
      if('MutationObserver' in window){mo=new MutationObserver(()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;for(const el of observed)if(!el.isConnected){io?.unobserve(el);observed.delete(el);}for(const el of touched)if(!el.isConnected)touched.delete(el);scan();});});mo.observe(root!,{childList:true,subtree:true});}
    }
    root.addEventListener('animationend',finished);root.addEventListener('animationcancel',finished);
    start();media.addEventListener('change',start);
    return()=>{media.removeEventListener('change',start);root.removeEventListener('animationend',finished);root.removeEventListener('animationcancel',finished);stop();};
  },[pathname,enabled,hero,reveal,stagger,hover,preset,speed]);
  return null;
}
