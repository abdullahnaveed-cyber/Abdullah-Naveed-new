import {isWorkflow,workflowLabels} from './automation-policy';
import {readCustomExecutionSteps} from './custom-automation-policy';
export const DIGEST_MAX_ATTEMPTS=3;
export const DIGEST_RETRY_WINDOW_MS=23*60*60*1000;
export const DIGEST_LEASE_MS=60_000;
export type DigestState='pending'|'sending'|'retry'|'accepted'|'failed'|'no-alerts';
export type Digest={state:DigestState;createdMs:number;attempts:number;leaseUntil:number;claim:string;text:string;configHash:string;reason:string};
export function readDigest(value:unknown):Digest|null{
 if(!value||typeof value!=='object')return null;
 const d=value as Record<string,unknown>;
 if(d.state!=='pending'&&d.state!=='sending'&&d.state!=='retry'&&d.state!=='accepted'&&d.state!=='failed'&&d.state!=='no-alerts')return null;
 const {createdMs,attempts,leaseUntil,claim,text,configHash,reason}=d;
 if(typeof createdMs!=='number'||!Number.isSafeInteger(createdMs)||createdMs<0||typeof attempts!=='number'||!Number.isInteger(attempts)||attempts<0||attempts>DIGEST_MAX_ATTEMPTS||typeof leaseUntil!=='number'||!Number.isSafeInteger(leaseUntil)||typeof claim!=='string'||typeof text!=='string'||text.length>8000||typeof configHash!=='string'||typeof reason!=='string')return null;
 return {state:d.state,createdMs,attempts,leaseUntil,claim,text,configHash,reason};
}
export function digestRetryAllowed(d:Digest,now:number){return now>=d.createdMs&&now-d.createdMs<DIGEST_RETRY_WINDOW_MS&&d.attempts<DIGEST_MAX_ATTEMPTS&&(d.state==='pending'||d.state==='retry'||(d.state==='sending'&&d.leaseUntil<=now));}
export function digestLines(day:string,templates:unknown[],custom:unknown[]){
 const lines:string[]=[];
 for(const value of templates){if(!value||typeof value!=='object')continue;const d=value as Record<string,unknown>;
 if(d.day!==day||d.mode!=='scheduled'||d.state!=='attention'||!isWorkflow(d.workflow)||typeof d.count!=='number'||!Number.isSafeInteger(d.count)||d.count<0)continue;
 lines.push(`${workflowLabels[d.workflow]}: ${d.count} records`);}
 for(const value of custom){if(!value||typeof value!=='object')continue;const d=value as Record<string,unknown>;
 if(d.day!==day||d.mode!=='scheduled'||d.state!=='attention')continue;
 const steps=readCustomExecutionSteps(d.steps);if(!steps.length)continue;
 // Workflow names and free-form text can contain personal information; never transmit them.
 lines.push('Custom workflow matched: '+steps.map(s=>`${workflowLabels[s.source]} ${s.count} (${s.matched?'matched':'not matched'})`).join('; '));}
 return lines;
}
export function retryableDigestStatus(status:number){return status===408||status===409||status===429||status>=500;}
