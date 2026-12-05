import {createHash,timingSafeEqual} from 'node:crypto';
import {NextResponse} from 'next/server';
import {consumeQuota,readBoundedJson} from '@/lib/request-security';
import {validCustomId,validWebhookEvent} from '@/lib/custom-automation-policy';
import {runCustomWorkflow} from '@/lib/custom-automation-store';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=30;
function reply(state:string,status:number,retryAfter?:number){
 return NextResponse.json({state},{status,headers:{'Cache-Control':'no-store',...(retryAfter?{'Retry-After':String(retryAfter)}:{})}});
}
export async function POST(req:Request){
 const secret=process.env.AUTOMATION_WEBHOOK_SECRET;
 if(process.env.AUTOMATION_WEBHOOK_ENABLED!=='true'||(process.env.APP_ENV==='staging'||process.env.VERCEL_ENV==='preview')||!secret||! /^[a-fA-F0-9]{64}$/.test(secret))return reply('unavailable',404);
 const header=req.headers.get('authorization')??'';
 if(header.length!==71||!timingSafeEqual(createHash('sha256').update(header).digest(),createHash('sha256').update(`Bearer ${secret}`).digest()))return reply('unauthorized',401);
 const body=await readBoundedJson(req,1024);
 if(!body.ok)return reply('invalid-request',body.status);
 const value=body.value;
 if(!value||typeof value!=='object'||Array.isArray(value))return reply('invalid-request',400);
 const data=value as Record<string,unknown>;
 if(Object.keys(data).length!==2||!validCustomId(data.workflowId)||!validWebhookEvent(data.eventId))return reply('invalid-request',400);
 const quota=await consumeQuota('automation-webhook',req);
 if(!quota.allowed)return reply('limited',quota.status,quota.retryAfter);
 try{
  const state=await runCustomWorkflow(data.workflowId,'webhook',new Date(),data.eventId);
  if(state==='disabled')return reply('unavailable',404);
  if(state==='configuration-changed')return reply('retry',409,5);
  // Do not expose workflow conditions, CRM counts, or whether attention is needed.
  return reply('accepted',200);
 }catch{return reply('retry',503,30);}
}
