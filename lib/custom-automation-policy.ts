import {isWorkflow,workflowResult,type Comparison,type Workflow} from './automation-policy';
export const MAX_CUSTOM_WORKFLOWS=10;
export const MAX_CONDITIONS=6;
export type Condition={source:Workflow;comparison:Comparison;threshold:number};
export const weekdays=[0,1,2,3,4,5,6] as const;
export function validWeekdays(v:unknown):v is number[]{return Array.isArray(v)&&v.length>=1&&v.length<=7&&new Set(v).size===v.length&&v.every(d=>Number.isInteger(d)&&d>=0&&d<=6);}
export function scheduledOn(config:CustomWorkflow,day:string){const date=new Date(`${day}T00:00:00Z`);return !config.weekdays||config.weekdays.includes(date.getUTCDay());}
export type CustomWorkflow={weekdays?:number[];afterReview?:boolean;name:string;enabled:boolean;webhookEnabled?:boolean;outboundEnabled?:boolean;taskEnabled?:boolean;match:'all'|'any';conditions:Condition[]};
export const validCustomId=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(v);
export function readCustomWorkflow(data:unknown):CustomWorkflow|null{
  if(!data||typeof data!=='object')return null;
  const d=data as Record<string,unknown>;
  if(typeof d.name!=='string'||!d.name.trim()||d.name.length>80||typeof d.enabled!=='boolean'||(d.webhookEnabled!==undefined&&typeof d.webhookEnabled!=='boolean')||(d.outboundEnabled!==undefined&&typeof d.outboundEnabled!=='boolean')||(d.taskEnabled!==undefined&&typeof d.taskEnabled!=='boolean')||(d.match!=='all'&&d.match!=='any')||!Array.isArray(d.conditions)||!d.conditions.length||d.conditions.length>MAX_CONDITIONS)return null;
  if(d.weekdays!==undefined&&!validWeekdays(d.weekdays))return null;
  if(d.afterReview!==undefined&&typeof d.afterReview!=='boolean'||d.afterReview===true&&(d.taskEnabled!==true||d.outboundEnabled!==true))return null;
  const conditions:Condition[]=[];
  for(const item of d.conditions){
    if(!item||!isWorkflow(item.source)||(item.comparison!=='at-least'&&item.comparison!=='at-most')||!Number.isInteger(item.threshold)||item.threshold<(item.comparison==='at-least'?1:0)||item.threshold>10000)return null;
    conditions.push({source:item.source,comparison:item.comparison,threshold:item.threshold});
  }
  return {name:d.name.trim(),enabled:d.enabled,webhookEnabled:d.webhookEnabled===true,match:d.match,conditions,...(d.afterReview===true?{afterReview:true}:{}),...(validWeekdays(d.weekdays)?{weekdays:d.weekdays}:{}),...(d.outboundEnabled===true?{outboundEnabled:true}:{}),...(d.taskEnabled===true?{taskEnabled:true}:{})};
}
export function parseCustomForm(form:FormData){
  const conditions=[];
  for(const key of form.keys())if(/^source\d+$/.test(key)&&Number(key.slice(6))>=MAX_CONDITIONS)return null;
  for(let i=0;i<MAX_CONDITIONS;i++){
    const source=form.get(`source${i}`);if(i>0&&(source==='none'||source===null))continue;
    const raw=form.get(`threshold${i}`);if(typeof raw!=='string'||!/^\d{1,5}$/.test(raw))return null;
    conditions.push({source,comparison:form.get(`comparison${i}`),threshold:Number(raw)});
  }
  const selected=form.getAll('weekdays');const days=selected.map(v=>typeof v==='string'&&/^[0-6]$/.test(v)?Number(v):NaN);
  if(form.has('weekdaySelection')&&!validWeekdays(days))return null;
  return readCustomWorkflow({...(form.has('weekdaySelection')?{weekdays:days}:{}),name:form.get('name'),enabled:form.get('enabled')==='on',webhookEnabled:form.get('webhookEnabled')==='on',outboundEnabled:form.get('outboundEnabled')==='on',taskEnabled:form.get('taskEnabled')==='on',afterReview:form.get('afterReview')==='on',match:form.get('match'),conditions});
}
export function evaluateCustom(config:CustomWorkflow,counts:number[]){
  if(counts.length!==config.conditions.length)throw Error('Incomplete counts');
  const steps=config.conditions.map((c,i)=>({...c,count:counts[i],matched:workflowResult(counts[i],c.threshold,c.comparison)==='attention'}));
  return {steps,state:(config.match==='all'?steps.every(s=>s.matched):steps.some(s=>s.matched))?'attention' as const:'clear' as const};
}

// Firestore history is untrusted at the read boundary. Narrow before indexing the workflow maps.
export type CustomExecutionStep = {source: Workflow; count: number; matched: boolean};
export function readCustomExecutionSteps(data: unknown): CustomExecutionStep[] {
  if (!Array.isArray(data)) return [];
  const steps: CustomExecutionStep[] = [];
  for (const item of data as unknown[]) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const {source, count, matched} = item as Record<string, unknown>;
    if (!isWorkflow(source) || typeof count !== 'number' || !Number.isSafeInteger(count) || count < 0 || typeof matched !== 'boolean') continue;
    steps.push({source, count, matched});
  }
  return steps;
}

// Opaque external event IDs only; no visitor payload or customer identifiers are required.
export const validWebhookEvent=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(v);
