import {timingSafeEqual} from 'node:crypto';
import {NextResponse} from 'next/server';
import {runScheduledCustomWorkflows} from '@/lib/custom-automation-store';
import {runScheduledWorkflows} from '@/lib/automation-store';
import {todayKarachi} from '@/lib/lead-crm';
import {prepareDailyDigest,deliverTodayDigest} from '@/lib/automation-digest';
export const runtime='nodejs';export const dynamic='force-dynamic';export const maxDuration=60;
export async function GET(req:Request){const secret=process.env.CRON_SECRET,expected=Buffer.from(`Bearer ${secret??''}`),actual=Buffer.from(req.headers.get('authorization')??'');if(!secret||actual.length!==expected.length||!timingSafeEqual(actual,expected))return NextResponse.json({error:'Unauthorized'},{status:401});if(process.env.AUTOMATION_DAILY_ENABLED!=='true'||process.env.VERCEL_ENV==='preview')return NextResponse.json({state:'disabled'});const now=new Date();const [results,custom]=await Promise.all([runScheduledWorkflows(now),runScheduledCustomWorkflows(now).catch(()=>['retry'])]);const failed=[...Object.values(results),...custom].some(v=>v==='retry'||v==='configuration-changed');if(failed)return NextResponse.json({state:'retry'},{status:503});let digest:string;try{const prepared=await prepareDailyDigest(now);digest=prepared==='disabled'?'disabled':todayKarachi(now)!==todayKarachi()?'expired':await deliverTodayDigest();}catch{digest='retry';}return NextResponse.json({state:digest==='retry'?'retry':['failed','expired','configuration-changed'].includes(digest)?'attention':'complete',digest},{status:digest==='retry'?503:200});}
