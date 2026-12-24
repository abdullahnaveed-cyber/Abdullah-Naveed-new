import { isCalendarDate } from './admin-dates';
export const leadStatuses = ['new','contacted','qualified','proposal_sent','converted','closed'] as const;
export const leadPriorities = ['low','normal','high','urgent'] as const;
export type LeadStatus = typeof leadStatuses[number];
export type LeadPriority = typeof leadPriorities[number];
export const leadLabels: Record<LeadStatus,string> = { new:'New', contacted:'Contacted', qualified:'Qualified', proposal_sent:'Proposal sent', converted:'Converted', closed:'Closed' };
export const LEAD_PAGE_SIZE = 25;
export const leadSources=["contact","course","guide","footer","service-finder","resource"] as const;
export const validLeadSource=(v:unknown):v is typeof leadSources[number]=>leadSources.some(s=>s===v);
export const validLeadId = (id: unknown): id is string => typeof id === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(id);
export const validStatus = (v: unknown): v is LeadStatus => leadStatuses.some(s => s === v);
export const validPriority = (v: unknown): v is LeadPriority => leadPriorities.some(s => s === v);
export function crmFields(data: Record<string,unknown>) {
  return { status: validStatus(data.status) ? data.status : 'new' as const,
    priority: validPriority(data.priority) ? data.priority : 'normal' as const,
    followUpDate: typeof data.followUpDate === 'string' && isCalendarDate(data.followUpDate) ? data.followUpDate : '',
    internalNotes: typeof data.internalNotes === 'string' ? data.internalNotes : '',
    crmRevision: typeof data.crmRevision === 'string' ? data.crmRevision : '' };
}
export function validateCrmForm(fd: FormData) {
  const id = fd.get('id'), status = fd.get('status'), priority = fd.get('priority'), followUpDate = fd.get('followUpDate'), notes = fd.get('internalNotes'), revision = fd.get('revision');
  if (!validLeadId(id) || !validStatus(status) || !validPriority(priority) || typeof followUpDate !== 'string' || (followUpDate && !isCalendarDate(followUpDate)) || typeof notes !== 'string' || notes.length > 4000 || typeof revision !== 'string' || revision.length > 80) return null;
  return { id, revision, patch: { status, priority, followUpDate, internalNotes: notes.trim() } };
}
export function leadUrl(params: { status?: string; kind?: string; priority?: string; source?: string; after?: string; before?: string; id?: string; result?: string } = {}) {
  const query = new URLSearchParams();
  for (const [k,v] of Object.entries(params)) if (v && !((k === 'status' || k === 'kind' || k === 'priority' || k === 'source') && v === 'all')) query.set(k,v);
  return '/admin/leads' + (query.size ? '?' + query.toString() : '');
}
export function todayKarachi(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  return ['year','month','day'].map(k => parts.find(p => p.type === k)?.value ?? '').join('-');
}
export function followUpLabel(date: string, status: LeadStatus, today = todayKarachi()) {
  if (!date || status === 'converted' || status === 'closed') return '';
  return date < today ? 'Overdue' : date === today ? 'Due today' : 'Scheduled';
}

// Stage-only updates must not overwrite notes, priorities or follow-up dates.
export function validateLeadStage(form:FormData){
 const id=form.get('id'),status=form.get('status'),revision=form.get('revision');
 if(!validLeadId(id)||!validStatus(status)||typeof revision!=='string'||revision.length>80)return null;
 return {id,status,revision};
}
