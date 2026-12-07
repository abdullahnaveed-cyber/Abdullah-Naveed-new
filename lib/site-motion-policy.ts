// Fixed, reviewed public section selectors. Never use administrator-supplied CSS selectors.
export const namedMotionSections = [
 {key:'home-paths',path:'/',label:'Homepage · Path cards',selector:'section[aria-labelledby="paths-heading"]'},
 {key:'home-problems',path:'/',label:'Homepage · Business / student problems',selector:'section[aria-labelledby="problems-heading"]'},
 {key:'home-method',path:'/',label:'Homepage · Method',selector:'section[aria-labelledby="method-heading"]'},
 {key:'home-work',path:'/',label:'Homepage · Selected work',selector:'section#work'},
 {key:'home-courses',path:'/',label:'Homepage · Courses',selector:'section#courses'},
 {key:'training-courses',path:'/training',label:'Training · Course catalogue',selector:'section#courses'},
 {key:'training-challenges',path:'/training',label:'Training · Learning challenges',selector:'section#learning-challenges'},
 {key:'training-journey',path:'/training',label:'Training · Learning journey',selector:'section#learning-journey'},
 {key:'training-projects',path:'/training',label:'Training · Student showcase',selector:'section#student-portfolio'},
 {key:'training-activities',path:'/training',label:'Training · Activities',selector:'section#training-activities'},
 {key:'training-faq',path:'/training',label:'Training · FAQs',selector:'section#faq'},
 {key:'consulting-problems',path:'/consulting',label:'Consulting · Problems',selector:'section#problems'},
 {key:'consulting-services',path:'/consulting',label:'Consulting · Services',selector:'section#services'},
 {key:'consulting-process',path:'/consulting',label:'Consulting · Process',selector:'section#process'},
 {key:'consulting-outcomes',path:'/consulting',label:'Consulting · Outcomes',selector:'section#outcomes'},
 {key:'consulting-faq',path:'/consulting',label:'Consulting · FAQs',selector:'section#faq'},
 {key:'work-services',path:'/work-with-me',label:'Work With Me · Services',selector:'section#services'},
 {key:'work-portfolio',path:'/work-with-me',label:'Work With Me · Portfolio',selector:'section#work'},
 {key:'work-process',path:'/work-with-me',label:'Work With Me · Process',selector:'section#process'},
 {key:'about-story',path:'/about',label:'About · Story',selector:'section#story'},
 {key:'about-expertise',path:'/about',label:'About · Expertise',selector:'section#expertise'},
 {key:'about-education',path:'/about',label:'About · Education',selector:'section#education'},
 {key:'about-certifications',path:'/about',label:'About · Certifications',selector:'section#certifications'},
 {key:'about-achievements',path:'/about',label:'About · Achievements',selector:'section#achievements'},
 {key:'about-skills',path:'/about',label:'About · Skills',selector:'section#skills'},
] as const;
export type NamedMotionKey=typeof namedMotionSections[number]['key'];

export const motionPresets = ['subtle','balanced','expressive'] as const;
export const motionSpeeds = ['fast','normal','slow'] as const;
export const motionFlags = ['enabled','hero','reveal','stagger','hover'] as const;
export const motionPages = ['home','about','consulting','training','student-portfolio','work-with-me','services','activities','blog','contact','other'] as const;
export const motionSections = ['hero','headings','cards','media'] as const;
export const motionEffects = ['inherit','off','fade','slide','scale','mask'] as const;
export type MotionPage = typeof motionPages[number];
export type MotionSection = typeof motionSections[number];
export type MotionEffect = typeof motionEffects[number];
export type SiteMotionSettings = { enabled:boolean; hero:boolean; reveal:boolean; stagger:boolean; hover:boolean; preset:typeof motionPresets[number]; speed:typeof motionSpeeds[number]; mobile:boolean; pageRules:Partial<Record<MotionPage,boolean>>; sectionEffects:Partial<Record<MotionSection,MotionEffect>>; namedEffects:Partial<Record<NamedMotionKey,MotionEffect>>; durationMs:number; staggerMs:number };
export const defaultSiteMotion: SiteMotionSettings = {enabled:true,hero:true,reveal:true,stagger:true,hover:true,preset:'expressive',speed:'normal',mobile:true,pageRules:{},sectionEffects:{},namedEffects:{},durationMs:0,staggerMs:90};
function record(value:unknown):Record<string,unknown>{return value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};}
export function motionPage(path:string):MotionPage{const segment=path.split('/').filter(Boolean)[0]??'home';return motionPages.find(p=>p===segment)??'other';}
export function pageMotionEnabled(settings:SiteMotionSettings,path:string){return settings.enabled&&settings.pageRules[motionPage(path)]!==false;}
export function motionEffect(settings:SiteMotionSettings,section:MotionSection,named?:NamedMotionKey):MotionEffect{
 const base=settings.sectionEffects[section]??'inherit';
 const override=named?settings.namedEffects?.[named]:'inherit';
 if(base==='off'||override==='off')return 'off';
 return override&&override!=='inherit'?override:base;
}
function bounded(v:unknown,min:number,max:number,fallback:number){return typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max?v:fallback;}
export function normalizeSiteMotion(value:unknown):SiteMotionSettings {
  const r=record(value);const out={...defaultSiteMotion,pageRules:{} as SiteMotionSettings['pageRules'],sectionEffects:{} as SiteMotionSettings['sectionEffects'],namedEffects:{} as SiteMotionSettings['namedEffects']};
  for(const k of motionFlags)if(typeof r[k]==='boolean')out[k]=r[k] as boolean;
  if(typeof r.mobile==='boolean')out.mobile=r.mobile;
  if(motionPresets.some(v=>v===r.preset))out.preset=r.preset as SiteMotionSettings['preset'];
  if(motionSpeeds.some(v=>v===r.speed))out.speed=r.speed as SiteMotionSettings['speed'];
  const pages=record(r.pageRules),sections=record(r.sectionEffects);
  for(const key of motionPages)if(typeof pages[key]==='boolean')out.pageRules[key]=pages[key] as boolean;
  for(const key of motionSections)if(motionEffects.some(v=>v===sections[key]))out.sectionEffects[key]=sections[key] as MotionEffect;
  const named=record(r.namedEffects);
  for(const {key} of namedMotionSections)if(motionEffects.some(v=>v===named[key]))out.namedEffects[key]=named[key] as MotionEffect;
  out.durationMs=r.durationMs===0?0:bounded(r.durationMs,250,1400,0);
  out.staggerMs=bounded(r.staggerMs,0,150,90);
  return out;
}
export function parseSiteMotionForm(fd:FormData):SiteMotionSettings|null {
  const preset=fd.get('preset'),speed=fd.get('speed');
  if(!motionPresets.some(v=>v===preset)||!motionSpeeds.some(v=>v===speed))return null;
  const result=normalizeSiteMotion({preset,speed});
  for(const k of motionFlags){const values=fd.getAll(k);if(values.length>1 || (values.length===1&&values[0]!=='on'))return null;result[k]=values.length===1;}
  const mobile=fd.getAll('mobile');if(mobile.length>1||mobile.some(v=>v!=='on'))return null;result.mobile=mobile.length===1;
  for(const key of motionPages){const v=fd.getAll('page:'+key);if(v.length!==1||!['on','off'].includes(String(v[0])))return null;result.pageRules[key]=v[0]==='on';}
  for(const key of motionSections){const v=fd.getAll('effect:'+key);if(v.length!==1||!motionEffects.some(e=>e===v[0]))return null;result.sectionEffects[key]=v[0] as MotionEffect;}
  for(const {key} of namedMotionSections){const v=fd.getAll('named:'+key);if(v.length>1||(v.length===1&&!motionEffects.some(e=>e===v[0])))return null;if(v.length===1)result.namedEffects[key]=v[0] as MotionEffect;}
  const d=fd.getAll('durationMs'),s=fd.getAll('staggerMs');if(d.length!==1||s.length!==1||typeof d[0]!=='string'||typeof s[0]!=='string'||!/^\d{1,4}$/.test(d[0])||!/^\d{1,3}$/.test(s[0]))return null;
  const duration=Number(d[0]),stagger=Number(s[0]);if((duration!==0&&(duration<250||duration>1400))||stagger>150)return null;
  result.durationMs=duration;result.staggerMs=stagger;return result;
}
