import {timingSafeEqual} from 'node:crypto';
import {NextResponse} from 'next/server';
import {runGeoIndexNow} from '@/lib/geo-indexnow';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=60;
export async function GET(req:Request){
  const secret=process.env.CRON_SECRET;
  const actual=Buffer.from(req.headers.get('authorization')??''),expected=Buffer.from(`Bearer ${secret??''}`);
  if(!secret||actual.length!==expected.length||!timingSafeEqual(actual,expected))return NextResponse.json({error:'Unauthorized'},{status:401});
  if(process.env.APP_ENV==='staging'||process.env.VERCEL_ENV==='preview'||process.env.SCHEDULED_JOBS_DISABLED==='true')return NextResponse.json({state:'disabled'});
  try{const result=await runGeoIndexNow();return NextResponse.json(result,{status:result.state==='retry'?503:200});}
  catch{console.error('GEO IndexNow job failed');return NextResponse.json({error:'Notification job unavailable; pending changes retained.'},{status:503});}
}
