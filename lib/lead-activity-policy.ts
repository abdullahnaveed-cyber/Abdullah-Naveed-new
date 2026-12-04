import {crmFields,followUpLabel,validLeadId} from './lead-crm';
export const activityChannels=['email','whatsapp','phone','meeting','other'] as const;
export type ActivityChannel=typeof activityChannels[number];
export const activityDirections=['outbound','inbound','internal'] as const;
export type ActivityDirection=typeof activityDirections[number];
export const ACTIVITY_LIMIT=50;
export type LeadActivity={id:string;channel:ActivityChannel;direction:ActivityDirection;note:string;at:string;actor:string};
const validChannel=(v:unknown):v is ActivityChannel=>activityChannels.some(c=>c===v);
const validDirection=(v:unknown):v is ActivityDirection=>activityDirections.some(c=>c===v);
export function validateActivityForm(form:FormData){
 const id=form.get('id'),revision=form.get('revision'),channel=form.get('channel'),direction=form.get('direction'),note=form.get('note');
 if(!validLeadId(id)||typeof revision!=='string'||revision.length>80||!validChannel(channel)||!validDirection(direction)||typeof note!=='string'||!note.trim()||note.length>1000)return null;
 return {id,revision,channel,direction,note:note.trim()};
}
export function readLeadActivity(raw:unknown):LeadActivity[]{
 if(!Array.isArray(raw))return [];
 return raw.slice(0,ACTIVITY_LIMIT).flatMap((value:unknown):LeadActivity[]=>{
  if(!value||typeof value!=='object')return [];
  const d=value as Record<string,unknown>;
  if(!validLeadId(d.id)||!validChannel(d.channel)||!validDirection(d.direction)||typeof d.note!=='string'||d.note.length>1000||typeof d.at!=='string'||!Number.isFinite(Date.parse(d.at))||typeof d.actor!=='string'||d.actor.length>128)return [];
  return [{id:d.id,channel:d.channel,direction:d.direction,note:d.note,at:d.at,actor:d.actor}];
 });
}
// Transparent operational urgency score, not a predicted probability of conversion.
export function leadAttention(data:Record<string,unknown>,today?:string){
 const crm=crmFields(data);if(crm.status==='closed'||crm.status==='converted')return {score:0,reasons:['Completed stage']};
 const reasons:string[]=[];let score=0;
 const add=(n:number,label:string)=>{score+=n;reasons.push(`${label} +${n}`);};
 if(crm.priority==='urgent')add(40,'Urgent priority');else if(crm.priority==='high')add(25,'High priority');else if(crm.priority==='normal')add(10,'Normal priority');
 const due=followUpLabel(crm.followUpDate,crm.status,today);if(due==='Overdue')add(40,'Overdue follow-up');else if(due==='Due today')add(30,'Due today');
 if(crm.status==='new')add(15,'New enquiry');else if(crm.status==='proposal_sent')add(15,'Proposal sent');else if(crm.status==='qualified')add(10,'Qualified');
 if((typeof data.email==='string'&&data.email.trim())||(typeof data.phone==='string'&&data.phone.trim()))add(5,'Contact available');
 return {score:Math.min(100,score),reasons};
}
