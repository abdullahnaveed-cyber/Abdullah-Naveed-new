export const workflows = ['testimonial-review','new-leads','due-followups'] as const;
export type Workflow = typeof workflows[number];
export const workflowLabels:Record<Workflow,string>={'testimonial-review':'Pending testimonial review','new-leads':'New lead inbox','due-followups':'Due CRM follow-ups'};
export const isWorkflow=(v:unknown):v is Workflow=>workflows.some(k=>k===v);
export function workflowConfig(data:Record<string,unknown>={}){
 return {enabled:data.enabled===true,threshold:typeof data.threshold==='number'&&Number.isInteger(data.threshold)&&data.threshold>=1&&data.threshold<=10000?data.threshold:1};
}
export function validateWorkflow(form:FormData){const key=form.get('workflow'),raw=form.get('threshold');if(!isWorkflow(key)||typeof raw!=='string'||!/^\d{1,5}$/.test(raw))return null;const threshold=Number(raw);return threshold>=1&&threshold<=10000?{key,enabled:form.get('enabled')==='on',threshold}:null;}
export function workflowResult(count:number,threshold:number){if(!Number.isSafeInteger(count)||count<0)throw new Error('Invalid count');return count>=threshold?'attention':'clear';}
