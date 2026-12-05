"use client";
import {useEffect,useRef} from 'react';
import {slugify} from '@/lib/slug';
// New records only: never change existing public addresses automatically.
export function NewRecordSuggestions({collection,existing}:{collection:string;existing:boolean}){
 const ref=useRef<HTMLSpanElement>(null);
 useEffect(()=>{if(existing||!['services','courses','posts','activities'].includes(collection))return;const form=ref.current?.closest('form');if(!form)return;
 const title=form.elements.namedItem('title'),slug=form.elements.namedItem('slug'),alt=form.elements.namedItem('imageAlt');if(!(title instanceof HTMLInputElement)||!(slug instanceof HTMLInputElement))return;
 let lastSlug='',lastAlt='',slugTouched=!!slug.value,altTouched=alt instanceof HTMLInputElement&&!!alt.value;
 const onSlug=()=>{if(slug.value!==lastSlug)slugTouched=true;};const onAlt=()=>{if(alt instanceof HTMLInputElement&&alt.value!==lastAlt)altTouched=true;};
 const update=()=>{const limit=collection==='services'?60:collection==='courses'?120:80;if(!slugTouched){lastSlug=slugify(title.value).replace(/-+/g,'-').replace(/^-+|-+$/g,'').slice(0,limit).replace(/-+$/,'');slug.value=lastSlug;slug.dispatchEvent(new Event('input',{bubbles:true}));}if(alt instanceof HTMLInputElement&&!altTouched){lastAlt=title.value.trim().slice(0,200);alt.value=lastAlt;alt.dispatchEvent(new Event('input',{bubbles:true}));}};
 title.addEventListener('input',update);title.addEventListener('change',update);slug.addEventListener('input',onSlug);if(alt instanceof HTMLInputElement)alt.addEventListener('input',onAlt);
 return()=>{title.removeEventListener('input',update);title.removeEventListener('change',update);slug.removeEventListener('input',onSlug);if(alt instanceof HTMLInputElement)alt.removeEventListener('input',onAlt);};
 },[collection,existing]);return <span ref={ref} hidden/>;
}
