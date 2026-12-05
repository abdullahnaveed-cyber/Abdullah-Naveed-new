import {analyticsSecret,parseNewsletterEvent,verifyNewsletterEvent} from '@/lib/newsletter-event-policy';
import {recordNewsletterEvent} from '@/lib/newsletter-event-store';
import {firebaseConfigured} from '@/lib/firebase-admin';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const reply=(status:number)=>new Response(null,{status,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}});
export async function POST(req:Request){
 const secret=analyticsSecret();if(!secret||!firebaseConfigured)return reply(503);
 if(req.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()!=='application/json')return reply(415);
 if(Number(req.headers.get('content-length'))>65536)return reply(413);
 const reader=req.body?.getReader();if(!reader)return reply(400);
 let raw:Buffer;try{let size=0;const chunks:Uint8Array[]=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>65536){void reader.cancel().catch(()=>{});return reply(413);}chunks.push(value);}raw=Buffer.concat(chunks,size);}catch{return reply(400);}finally{reader.releaseLock();}
 if(!verifyNewsletterEvent(raw,req.headers,secret))return reply(401);
 let payload:unknown;try{payload=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));}catch{return reply(400);}
 const event=parseNewsletterEvent(payload);if(!event)return reply(204);
 try{const result=await recordNewsletterEvent(event.key,event.kind);return reply(result==='unmatched'&&event.tagged?503:204);}catch{return reply(503);}
}
