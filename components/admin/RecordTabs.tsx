"use client";
import {useId,useRef,useState,type ReactNode,type KeyboardEvent} from 'react';
import {flushSync} from 'react-dom';
export function RecordTabs({tabs}:{tabs:{key:string;label:string;body:ReactNode}[]}){
 const uid=useId(), [active,setActive]=useState(tabs[0]?.key??'general');
 const [validation,setValidation]=useState('');const firstInvalid=useRef(false);const root=useRef<HTMLDivElement>(null);
 function key(e:KeyboardEvent<HTMLButtonElement>,i:number){let next:number;switch(e.key){case 'ArrowRight':next=(i+1)%tabs.length;break;case 'ArrowLeft':next=(i+tabs.length-1)%tabs.length;break;case 'Home':next=0;break;case 'End':next=tabs.length-1;break;default:return;}e.preventDefault();setActive(tabs[next].key);root.current?.querySelector<HTMLButtonElement>(`[data-tab-key="${tabs[next].key}"]`)?.focus();}
 return <div ref={root} className="min-w-0 space-y-4" onInput={()=>setValidation('')} onInvalidCapture={e=>{e.preventDefault();if(firstInvalid.current)return;const el=e.target as HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement;const panel=el.closest<HTMLElement>('[data-record-panel]');if(!panel)return;firstInvalid.current=true;const k=panel.dataset.recordPanel!;for(let p=el.parentElement;p&&p!==panel;p=p.parentElement)if(p instanceof HTMLDetailsElement)p.open=true;const message=el.validationMessage||'Review this required field.';const name=el.labels?.[0]?.textContent?.trim()||el.name||'Field';flushSync(()=>{setActive(k);setValidation(`${name}: ${message}`);});requestAnimationFrame(()=>el.focus());queueMicrotask(()=>{firstInvalid.current=false;});}}>
  <div role="tablist" aria-label="Record sections" className="flex flex-wrap gap-1 rounded-xl border border-[#e5e5e8] bg-white p-1.5">{tabs.map((t,i)=><button key={t.key} id={`${uid}-tab-${t.key}`} data-tab-key={t.key} type="button" role="tab" aria-selected={active===t.key} aria-controls={`${uid}-panel-${t.key}`} tabIndex={active===t.key?0:-1} onClick={()=>setActive(t.key)} onKeyDown={e=>key(e,i)} className={`min-h-10 rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${active===t.key?'bg-[#303030] text-white':'text-[#555] hover:bg-[#f5f5f5]'}`}>{t.label}</button>)}</div>
  {validation&&<p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{validation}</p>}
  {/* Keep all panels mounted: hidden controls still belong to the original form. */}
  {tabs.map(t=><div key={t.key} role="tabpanel" data-record-panel={t.key} id={`${uid}-panel-${t.key}`} aria-labelledby={`${uid}-tab-${t.key}`} hidden={active!==t.key}>{t.body}</div>)}
 </div>;
}
