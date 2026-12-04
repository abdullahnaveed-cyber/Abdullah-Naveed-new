import {timingSafeEqual} from 'node:crypto';
import {NextResponse} from 'next/server';
import {runScheduledCustomWorkflows} from '@/lib/custom-automation-store';
import {runScheduledWorkflows} from '@/lib/automation-store';
export const runtime='nodejs';export const dynamic='force-dynamic';export const maxDuration=60;
export async function GET(req:Request){const secret=process.env.CRON_SECRET,expected=Buffer.from(`Bearer ${secret??''}`),actual=Buffer.from(req.headers.get('authorization')??'');if(!secret||actual.length!==expected.length||!timingSafeEqual(actual,expected))return NextResponse.json({error:'Unauthorized'},{status:401});if(process.env.AUTOMATION_DAILY_ENABLED!=='true'||process.env.VERCEL_ENV==='preview')return NextResponse.json({state:'disabled'});const [results,custom]=await Promise.all([runScheduledWorkflows(),runScheduledCustomWorkflows().catch(()=>['retry'])]);const failed=[...Object.values(results),...custom].some(v=>v==='retry'||v==='configuration-changed');return NextResponse.json({state:failed?'retry':'complete'},{status:failed?503:200});}
