export const workflows = ['testimonial-review','new-leads','due-followups','pending-appointments','draft-articles'] as const;
export type Workflow = typeof workflows[number];
export type Comparison = 'at-least'|'at-most';
export const workflowLabels:Record<Workflow,string>={'testimonial-review':'Pending testimonial review','new-leads':'New lead inbox','due-followups':'Due CRM follow-ups','pending-appointments':'Pending appointments','draft-articles':'Unpublished articles'};
export const workflowLinks:Record<Workflow,string>={'testimonial-review':'/admin/testimonial-submissions','new-leads':'/admin/leads','due-followups':'/admin/leads','pending-appointments':'/admin/appointments','draft-articles':'/admin/content/posts'};
export const isWorkflow=(v:unknown):v is Workflow=>workflows.some(k=>k===v);
export function workflowConfig(data:Record<string,unknown>={}){
 const comparison:Comparison=data.comparison==='at-most'?'at-most':'at-least';
 return {enabled:data.enabled===true,comparison,threshold:typeof data.threshold==='number'&&Number.isInteger(data.threshold)&&data.threshold>=(comparison==='at-least'?1:0)&&data.threshold<=10000?data.threshold:1};
}
export function validateWorkflow(form:FormData){const key=form.get('workflow'),raw=form.get('threshold'),comparison=form.get('comparison')??'at-least';if(!isWorkflow(key)||typeof raw!=='string'||!/^\d{1,5}$/.test(raw)||(comparison!=='at-least'&&comparison!=='at-most'))return null;const threshold=Number(raw);return threshold>=(comparison==='at-least'?1:0)&&threshold<=10000?{key,enabled:form.get('enabled')==='on',threshold,comparison}:null;}
export function workflowResult(count:number,threshold:number,comparison:Comparison='at-least'){if(!Number.isSafeInteger(count)||count<0)throw new Error('Invalid count');return (comparison==='at-most'?count<=threshold:count>=threshold)?'attention':'clear';}
