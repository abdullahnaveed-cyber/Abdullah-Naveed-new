'use client';
import {useState,useRef,useEffect} from 'react';
import {RichDescription} from './RichDescription';
import {serializeRich,plainBody} from '@/lib/rich-content';
import type {Block} from '@/lib/dynamic-page-policy';
export function RecordDescription({initial,required=false}:{initial:Block[];required?:boolean}){
 const [body,setBody]=useState(''),[valid,setValid]=useState(true),[empty,setEmpty]=useState(!plainBody(initial).trim());const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=root.current;if(!el)return;const invalid=()=>{setValid(false);};el.addEventListener('rich-description-invalid',invalid);return()=>el.removeEventListener('rich-description-invalid',invalid);},[]);
 return <div ref={root} data-rich-content-invalid={!valid||(required&&empty)?'true':undefined}><input type="hidden" name="richBody" value={body}/><RichDescription initial={initial} onImportTitle={title=>{const field=root.current?.closest('form')?.elements.namedItem('title');if(field instanceof HTMLInputElement&&!field.value.trim()){field.value=title.slice(0,field.maxLength>0?field.maxLength:160);field.dispatchEvent(new Event('input',{bubbles:true}));}}} onChange={blocks=>{setBody(serializeRich(blocks));setValid(true);setEmpty(!plainBody(blocks).trim());root.current?.dispatchEvent(new Event('input',{bubbles:true}));}}/>{required&&empty&&<p className="mt-2 text-xs text-red-700">Description is required.</p>}</div>;
}
