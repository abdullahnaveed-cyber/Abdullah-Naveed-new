'use client';
import { useState } from 'react';
import { validDate } from '@/lib/appointment-config';
import { btnLight,input } from '@/components/admin/ui';
export function BlockedDates({initial}:{initial:string[]}){
 const [dates,setDates]=useState(initial),[date,setDate]=useState('');
 return <div className="space-y-2"><label className="block text-sm font-medium">Block a date<input type="date" className={`${input} mt-1`} value={date} onChange={e=>setDate(e.target.value)}/></label><button type="button" className={btnLight} disabled={!validDate(date)||dates.includes(date)||dates.length>=100} onClick={()=>{setDates(old=>[...old,date].sort());setDate('');}}>Add blocked date</button><input type="hidden" name="blocked" value={dates.join('\n')}/><div className="flex flex-wrap gap-2">{dates.map(d=><button type="button" className={btnLight} key={d} aria-label={`Remove blocked date ${d}`} onClick={()=>setDates(old=>old.filter(v=>v!==d))}>{d} ×</button>)}</div><p className="text-xs text-[#616161]">Blocked dates prevent new bookings only. Review existing appointments separately.</p></div>;
}
