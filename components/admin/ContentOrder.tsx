'use client';
import {useState} from 'react';
import {moveRecord} from '@/lib/content-order-policy';
import {saveOrder} from '@/app/admin/(protected)/content-tools/[collection]/order/actions';
import {btnDark,btnLight,Card} from './ui';
import {ArrowUp,ArrowDown,DragHandle} from '@/components/icons/FilledIcons';
type Row={id:string;label:string};
export function ContentOrder({collection,initial}:{collection:string;initial:Row[]}){
  const [rows,setRows]=useState(initial),[drag,setDrag]=useState<string|null>(null);
  const baseline=JSON.stringify(initial.map(r=>r.id)),order=JSON.stringify(rows.map(r=>r.id));
  return <form action={saveOrder} className="space-y-4">
    <input type="hidden" name="collection" value={collection}/><input type="hidden" name="baseline" value={baseline}/><input type="hidden" name="order" value={order}/>
    <Card><ol className="divide-y">{rows.map((row,index)=><li key={row.id} className="flex flex-wrap items-center gap-3 p-3" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(drag)setRows(old=>moveRecord(old,old.findIndex(r=>r.id===drag),old.findIndex(r=>r.id===row.id)));setDrag(null);}}>
      <span draggable onDragStart={e=>{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',row.id);setDrag(row.id);}} onDragEnd={()=>setDrag(null)} className="cursor-grab rounded bg-[#f1f1f1] px-3 py-2 text-sm" title="Drag to reorder" aria-hidden="true"><DragHandle size={16}/></span>
      <span className="min-w-0 flex-1 break-words text-sm"><span className="mr-2 text-[#616161]">{index+1}.</span>{row.label}</span>
      <button type="button" className={btnLight} disabled={index===0} aria-label={`Move ${row.label} up`} onClick={()=>setRows(old=>moveRecord(old,index,index-1))}><ArrowUp size={16} aria-hidden="true"/></button>
      <button type="button" className={btnLight} disabled={index===rows.length-1} aria-label={`Move ${row.label} down`} onClick={()=>setRows(old=>moveRecord(old,index,index+1))}><ArrowDown size={16} aria-hidden="true"/></button>
    </li>)}</ol></Card>
    <div className="flex flex-wrap gap-2"><button className={btnDark} disabled={baseline===order||!rows.length}>Save display order</button><button type="button" className={btnLight} onClick={()=>setRows(initial)}>Reset</button><span className="self-center text-sm text-[#616161]" role="status">{baseline===order?'No unsaved changes':'Unsaved order changes'}</span></div>
  </form>;
}
