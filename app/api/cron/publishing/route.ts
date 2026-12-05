import {timingSafeEqual} from 'node:crypto';
import {NextResponse} from 'next/server';
import {revalidatePath} from 'next/cache';
import {runOutboundQueue} from '@/lib/outbound-store';
import {publishingEnabled,runDuePublications} from '@/lib/publishing-store';
export const runtime='nodejs';export const dynamic='force-dynamic';export const maxDuration=60;
export async function GET(req:Request){const secret=process.env.CRON_SECRET,expected=Buffer.from(`Bearer ${secret??''}`),actual=Buffer.from(req.headers.get('authorization')??'');if(!secret||actual.length!==expected.length||!timingSafeEqual(actual,expected))return NextResponse.json({error:'Unauthorized'},{status:401});if(process.env.APP_ENV==='staging'||process.env.VERCEL_ENV==='preview'||process.env.SCHEDULED_JOBS_DISABLED==='true')return NextResponse.json({state:'disabled'});try{const [result,outbound]=await Promise.all([runDuePublications().catch(()=>({published:0,changed:0,skipped:0,failed:1})),runOutboundQueue().catch(()=>({enabled:true,processed:0,failed:1}))]);if(result.published)revalidatePath('/','layout');return NextResponse.json({publishingEnabled:publishingEnabled(),...result,outbound},{status:result.failed||outbound.failed?503:200,headers:{'Cache-Control':'no-store'}});}catch{return NextResponse.json({state:'retry'},{status:503});}}
