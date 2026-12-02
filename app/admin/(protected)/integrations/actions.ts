"use server";
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { getIntegrationOptions, integrationLog } from '@/lib/integrations';
import { isIntegrationId, publicFields, idPatterns, validCalendar, validModel, type IntegrationOptions } from '@/lib/integration-config';
import { googleMapEmbed } from '@/lib/contact-map';
import { askClaude } from '@/lib/ai';
import { sendWhatsAppLeadAlert } from '@/lib/whatsapp-lead-alert';
import { runBlogAgent } from '@/lib/blog-agent';

export async function saveIntegrations(fd:FormData):Promise<{error?:string}|void> {
 await requireAdmin();
 const id=String(fd.get('integration')??'');
 if(!isIntegrationId(id)||id==='firebase'||id==='vercel')return {error:'Unknown integration.'};
 const value=(k:string)=>String(fd.get(k)??'').trim();
 const site:Record<string,string>={}, opts:Partial<IntegrationOptions>={};
 if(id in publicFields){const k=publicFields[id as keyof typeof publicFields];const v=value('identifier');if(v&&!idPatterns[id as keyof typeof publicFields].test(v))return {error:'Please enter a valid identifier.'};site[k]=v;}
 if(id==='clarity'){const v=value('identifier');if(v&&!idPatterns.clarity.test(v))return {error:'Invalid Clarity project ID.'};opts.clarityId=v;}
 if(id==='calendar'){const v=value('calendarUrl');if(v&&!validCalendar(v))return {error:'Use a supported HTTPS booking provider (Calendly, Cal.com, Google Calendar or Microsoft Bookings).'};opts.calendarUrl=v;}
 if(id==='maps'){const v=value('contactMapEmbed');if(v&&!googleMapEmbed(v))return {error:'Paste a valid Google Maps embed code or URL.'};if(value('contactMapAddress').length>500)return {error:'Address is too long.'};site.contactMapEmbed=v;site.contactMapAddress=value('contactMapAddress');}
 if(id==='chat'||id==='blog'){
  const model=value('model');if(!validModel(model))return {error:'Invalid model identifier.'};
  if(id==='chat') {const tokens=Number(value('chatTokens'));if(![300,500,800,1000].includes(tokens))return {error:'Invalid response length.'};if(value('chatName').length>60||value('chatWelcome').length>500||value('chatInstructions').length>2000)return {error:'Assistant text is too long.'};Object.assign(opts,{chatModel:model,chatName:value('chatName'),chatWelcome:value('chatWelcome'),chatInstructions:value('chatInstructions'),chatTokens:tokens});}
  else {const days=Number(value('blogDays'));if(![1,2,3,7].includes(days)||value('blogTopics').length>3000||value('blogTone').length>300)return {error:'Invalid blog configuration.'};Object.assign(opts,{blogModel:model,blogTopics:value('blogTopics'),blogTone:value('blogTone'),blogDays:days});}
 }
 try {const db=adminDb();const batch=db.batch();batch.set(db.collection('settings').doc('integrations'),{...opts,enabled:{[id]:fd.get('enabled')==='on'}},{merge:true});if(Object.keys(site).length)batch.set(db.collection('settings').doc('site'),site,{merge:true});await batch.commit();}catch{return {error:'Could not save settings. Please try again.'};}
 await integrationLog(id,'save','Configuration saved');revalidatePath('/','layout');redirect('/admin/integrations?app='+id+'&saved=1');
}

// Only explicit admin actions invoke providers. No arbitrary URLs or recipients accepted.
export async function testIntegration(fd:FormData):Promise<{error?:string}|void> {
 await requireAdmin();const id=String(fd.get('integration')??'');
 if(!isIntegrationId(id)||!['firebase','chat','blog','email','whatsapp'].includes(id))return {error:'Unsupported connection test.'};
 const opts=await getIntegrationOptions();let result='';let ok=false;
 try {
  if(id==='firebase'){await adminDb().collection('settings').doc('site').get();result='Firestore read succeeded';ok=true;}
  if(id==='chat'||id==='blog'){const model=(id==='chat'?opts.chatModel||process.env.AI_CHAT_MODEL:opts.blogModel||process.env.AI_BLOG_MODEL);await askClaude({model:model||(id==='chat'?'claude-haiku-5-5':'claude-sonnet-5-5'),system:'Reply with OK.',messages:[{role:'user',content:'Connection test'}],maxTokens:16});result='AI API accepted a test request';ok=true;}
  if(id==='email'){const {RESEND_API_KEY:key,CONTACT_TO_EMAIL:to,CONTACT_FROM_EMAIL:from}=process.env;if(!key||!to||!from)throw Error('missing');const res=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({from,to,subject:'Website integration test',text:'Your admin requested this email test.'}),signal:AbortSignal.timeout(8000)});ok=res.ok;result=ok?'Email accepted by provider; delivery unconfirmed':`Email rejected (HTTP ${res.status})`;}
  if(id==='whatsapp'){const status=await sendWhatsAppLeadAlert({name:'Integration test',phone:'0000000000',courseTitle:'Admin test'});ok=status==='accepted';result=ok?'WhatsApp accepted; delivery unconfirmed':`WhatsApp: ${status}`;}
 }catch {result='Test failed. Check credentials, configuration and provider permissions.';}
 await integrationLog(id,'test',result);revalidatePath('/admin/integrations');redirect('/admin/integrations?app='+id+'&test='+(ok?'ok':'failed'));
}
export async function generateBlogDraft():Promise<{error?:string}|void>{await requireAdmin();try{const r=await runBlogAgent(true);await integrationLog('blog','manual run',r.status+(r.reason?': '+r.reason:''));}catch{await integrationLog('blog','manual run','Failed');return {error:'Draft generation failed. Check the AI configuration.'};}revalidatePath('/admin/integrations');redirect('/admin/integrations?app=blog&run=1');}
