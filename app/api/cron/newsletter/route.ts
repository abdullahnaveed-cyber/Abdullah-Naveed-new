import {timingSafeEqual} from 'node:crypto';
import {NextResponse} from 'next/server';
import {runScheduledCampaign} from '@/lib/newsletter-campaign-store';
export const runtime='nodejs';export const dynamic='force-dynamic';export const maxDuration=60;
const reply=(state:string,status=200)=>NextResponse.json({state},{status,headers:{'Cache-Control':'no-store'}});
export async function GET(req:Request){
 const secret=process.env.CRON_SECRET,expected=Buffer.from(`Bearer ${secret??''}`),actual=Buffer.from(req.headers.get('authorization')??'');
 if(!secret||actual.length!==expected.length||!timingSafeEqual(actual,expected))return reply('unauthorized',401);
 if(process.env.APP_ENV==='staging'||process.env.VERCEL_ENV==='preview'||process.env.SCHEDULED_JOBS_DISABLED==='true')return reply('disabled');
 try{const state=await runScheduledCampaign();return reply(state,state==='unavailable'?503:200);}catch{return reply('unavailable',503);}
}
