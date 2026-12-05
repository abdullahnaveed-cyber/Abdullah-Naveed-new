'use client';
import {useState} from 'react';
import {MAX_CONDITIONS,type Condition,type CustomWorkflow} from '@/lib/custom-automation-policy';
import {workflows,workflowLabels,type Workflow,type Comparison} from '@/lib/automation-policy';
import {btnDark,btnLight,input} from '@/components/admin/ui';
import {saveCustom} from './actions';
const defaultCondition:Condition={source:'new-leads',comparison:'at-least',threshold:1};
export function WorkflowBuilder({config,id,revision}:{config?:CustomWorkflow;id?:string;revision?:string}){
 const [conditions,setConditions]=useState<Condition[]>(()=>config?.conditions.map(c=>({...c}))??[{...defaultCondition}]);
 const [dragged,setDragged]=useState<number|null>(null);
 const [match,setMatch]=useState<'all'|'any'>(config?.match??'all');
 const [daily,setDaily]=useState(config?.enabled??false);
 const [webhook,setWebhook]=useState(config?.webhookEnabled??false);
 const update=(index:number,patch:Partial<Condition>)=>setConditions(old=>old.map((c,i)=>i===index?{...c,...patch}:c));
 const move=(index:number,delta:number)=>setConditions(old=>{const next=[...old],target=index+delta;if(index<0||index>=next.length||target<0||target>=next.length)return old;const [item]=next.splice(index,1);next.splice(target,0,item);return next;});
 return <form action={saveCustom} className="space-y-4">
 {id&&<><input type="hidden" name="id" value={id}/><input type="hidden" name="revision" value={revision}/></>}
 <label className="block text-sm font-medium">Workflow name<input className={input} required name="name" maxLength={80} defaultValue={config?.name} placeholder="e.g. Review workload"/></label>
 <div className="space-y-2 rounded-xl border border-[#e3e3e3] bg-[#f6f6f7] p-3 sm:p-4">
 <section className="rounded-lg border bg-white p-4"><h3 className="text-xs font-semibold uppercase tracking-wide text-[#616161]">01 · Triggers</h3><p className="mt-2 text-sm font-medium">Manual run is always available</p><label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="enabled" checked={daily} onChange={e=>setDaily(e.target.checked)}/> Daily at 11:00 PKT (requires cron)</label><label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="webhookEnabled" checked={webhook} onChange={e=>setWebhook(e.target.checked)}/> Authenticated external webhook</label>{webhook&&<p className="mt-2 text-xs text-[#616161]">Requires server configuration. Only runs private count checks; no external action.</p>}</section>
 <div aria-hidden="true" className="text-center text-lg text-[#616161]">↓</div>
 <section className="rounded-lg border bg-white p-4"><h3 className="text-xs font-semibold uppercase tracking-wide text-[#616161]">02 · Condition nodes</h3><label className="my-3 block text-sm">Branch when<select className={input} name="match" value={match} onChange={e=>setMatch(e.target.value==='any'?'any':'all')}><option value="all">All conditions match (AND)</option><option value="any">Any condition matches (OR)</option></select></label>
 {conditions.map((condition,i)=><div key={i}>
 {i>0&&<p className="py-1 text-center text-xs font-semibold text-[#616161]">{match==='all'?'AND':'OR'}</p>}
 <fieldset onDragOver={e=>{if(dragged!==null)e.preventDefault();}} onDrop={e=>{if(dragged!==null){e.preventDefault();move(dragged,i-dragged);setDragged(null);}}} className="space-y-3 rounded-lg border bg-[#fafafa] p-3"><legend className="px-1 text-xs font-semibold">Condition {i+1}</legend>
 <label className="block text-xs">Data source<select className={input} name={`source${i}`} value={condition.source} onChange={e=>update(i,{source:e.target.value as Workflow})}>{workflows.map(key=><option key={key} value={key}>{workflowLabels[key]}</option>)}</select></label>
 <div className="grid gap-2 sm:grid-cols-2"><label className="text-xs">Compare<select className={input} name={`comparison${i}`} value={condition.comparison} onChange={e=>{const comparison=e.target.value as Comparison;update(i,{comparison,threshold:Math.max(comparison==='at-least'?1:0,condition.threshold)});}}><option value="at-least">At least ≥</option><option value="at-most">At most ≤</option></select></label><label className="text-xs">Count<input className={input} type="number" name={`threshold${i}`} min={condition.comparison==='at-least'?1:0} max={10000} required value={Number.isNaN(condition.threshold)?'':condition.threshold} onChange={e=>update(i,{threshold:e.target.valueAsNumber})}/></label></div>
 <div className="flex flex-wrap gap-2"><span draggable onDragStart={e=>{setDragged(i);e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain","condition");}} onDragEnd={()=>setDragged(null)} className="hidden cursor-grab rounded border px-3 py-2 text-xs sm:inline-block" aria-hidden="true">↕ Drag</span><button type="button" className={btnLight} disabled={i===0} onClick={()=>move(i,-1)} aria-label={`Move condition ${i+1} up`}>↑ Up</button><button type="button" className={btnLight} disabled={i===conditions.length-1} onClick={()=>move(i,1)} aria-label={`Move condition ${i+1} down`}>↓ Down</button><button type="button" className={btnLight} disabled={conditions.length===1} onClick={()=>setConditions(old=>old.filter((_,j)=>i!==j))}>Remove</button></div>
 </fieldset></div>)}
 {Array.from({length:MAX_CONDITIONS-conditions.length},(_,i)=><input key={i} type="hidden" name={`source${i+conditions.length}`} value="none"/>)}
 <button type="button" className={`${btnLight} mt-3`} disabled={conditions.length>=MAX_CONDITIONS} onClick={()=>setConditions(old=>old.length>=MAX_CONDITIONS?old:[...old,{...defaultCondition}])}>+ Add condition ({conditions.length}/{MAX_CONDITIONS})</button></section>
 <div aria-hidden="true" className="text-center text-lg text-[#616161]">↓</div>
 <div className="grid gap-2 sm:grid-cols-2"><section className="rounded-lg border border-[#aee9d1] bg-[#f1fbf6] p-3 text-sm"><h3 className="font-semibold">03 · IF {match==='all'?'all':'any'} match</h3>Record a private attention alert.<label className="mt-2 flex items-start gap-2"><input type="checkbox" name="taskEnabled" defaultChecked={config?.taskEnabled??false}/> Create a private review task for manual or scheduled matches.</label><label className="mt-2 flex items-start gap-2"><input type="checkbox" name="outboundEnabled" defaultChecked={config?.outboundEnabled??false}/> Queue an outbound webhook for manual or scheduled matches (requires configuration).</label></section><section className="rounded-lg border bg-white p-3 text-sm"><h3 className="font-semibold">ELSE</h3>Record a clear result.</section></div>
 </div><button className={btnDark}>{id?'Update workflow':'Create workflow'}</button></form>;
}
