import { consumeQuota, readBoundedJson } from "@/lib/request-security";
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { firebaseConfigured } from '@/lib/firebase-admin';
import { availability, createAppointment, BookingError } from '@/lib/appointments';
import { validDate, timeLabel } from '@/lib/appointment-config';
import { getIntegrationOptions } from '@/lib/integrations';
import { enabled } from '@/lib/integration-config';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
const schema=z.object({date:z.string().refine(validDate),start:z.number().int().min(0).max(1439),name:z.string().trim().min(2).max(80),email:z.string().trim().email().max(120),phone:z.string().trim().max(32).regex(/^[+\d\s()-]*$/).optional().default(''),message:z.string().trim().max(1000).optional().default(''),website:z.string().max(200).optional().default('')});
function quotaFailure(q: {status:429|503;retryAfter:number}) {return NextResponse.json({error:q.status===429?'Too many attempts. Please try again later.':'Booking is temporarily unavailable.'},{status:q.status,headers:{'Cache-Control':'no-store','Retry-After':String(q.retryAfter)}});}
function failure(e:unknown){if(e instanceof BookingError)return reply({error:e.message},e.status);console.error('Appointment operation failed');return reply({error:'Booking is temporarily unavailable. Please try again or contact us.'},503);}
export async function GET(req:Request){const date=new URL(req.url).searchParams.get('date')||'';if(!validDate(date))return reply({error:'Choose a valid date.'},400);if(!firebaseConfigured)return reply({error:'Online booking is unavailable.'},503);const quota=await consumeQuota('availability',req);if(!quota.allowed)return quotaFailure(quota);try{return reply(await availability(date));}catch(e){return failure(e);}}
export async function POST(req:Request){if(!firebaseConfigured)return reply({error:'Online booking is unavailable.'},503);const inputBody=await readBoundedJson(req,16*1024);if(!inputBody.ok)return reply({error:inputBody.error},inputBody.status);const p=schema.safeParse(inputBody.value);if(!p.success||p.data.website)return reply({error:'Please check your details.'},400);const {website,...input}=p.data;const quota=await consumeQuota('appointment',req);if(!quota.allowed)return quotaFailure(quota);
 try{const a=await createAppointment(input);try{const opts=await getIntegrationOptions();const key=process.env.RESEND_API_KEY,to=process.env.CONTACT_TO_EMAIL,from=process.env.CONTACT_FROM_EMAIL;if(enabled(opts,'email')&&key&&to&&from){const res=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},signal:AbortSignal.timeout(5000),body:JSON.stringify({from,to,reply_to:a.email,subject:'New free call appointment request',text:`Date: ${a.date}\nTime: ${timeLabel(a.start)}–${timeLabel(a.end)} PKT\nName: ${a.name}\nEmail: ${a.email}\nPhone: ${a.phone}\nNotes: ${a.message}\nReview the request in Admin → Appointments.`})});if(!res.ok)console.error('Appointment alert not accepted');}}catch{console.error('Appointment alert failed');}return reply({ok:true,id:a.id,date:a.date,start:a.start,end:a.end,status:a.status},201);}catch(e){return failure(e);}}
