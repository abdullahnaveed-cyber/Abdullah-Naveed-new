export const motionPresets = ['subtle','balanced','expressive'] as const;
export const motionSpeeds = ['fast','normal','slow'] as const;
export const motionFlags = ['enabled','hero','reveal','stagger','hover'] as const;
export const motionPages = ['home','about','consulting','training','student-portfolio','work-with-me','services','activities','blog','contact','other'] as const;
export const motionSections = ['hero','headings','cards','media'] as const;
export const motionEffects = ['inherit','off','fade','slide','scale','mask'] as const;
export type MotionPage = typeof motionPages[number];
export type MotionSection = typeof motionSections[number];
export type MotionEffect = typeof motionEffects[number];
export type SiteMotionSettings = { enabled:boolean; hero:boolean; reveal:boolean; stagger:boolean; hover:boolean; preset:typeof motionPresets[number]; speed:typeof motionSpeeds[number]; mobile:boolean; pageRules:Partial<Record<MotionPage,boolean>>; sectionEffects:Partial<Record<MotionSection,MotionEffect>>; durationMs:number; staggerMs:number };
export const defaultSiteMotion: SiteMotionSettings = {enabled:true,hero:true,reveal:true,stagger:true,hover:true,preset:'expressive',speed:'normal',mobile:true,pageRules:{},sectionEffects:{},durationMs:0,staggerMs:90};
function record(value:unknown):Record<string,unknown>{return value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};}
export function motionPage(path:string):MotionPage{const segment=path.split('/').filter(Boolean)[0]??'home';return motionPages.find(p=>p===segment)??'other';}
export function pageMotionEnabled(settings:SiteMotionSettings,path:string){return settings.enabled&&settings.pageRules[motionPage(path)]!==false;}
export function motionEffect(settings:SiteMotionSettings,section:MotionSection):MotionEffect{return settings.sectionEffects[section]??'inherit';}
function bounded(v:unknown,min:number,max:number,fallback:number){return typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max?v:fallback;}
export function normalizeSiteMotion(value:unknown):SiteMotionSettings {
  const r=record(value);const out={...defaultSiteMotion,pageRules:{} as SiteMotionSettings['pageRules'],sectionEffects:{} as SiteMotionSettings['sectionEffects']};
  for(const k of motionFlags)if(typeof r[k]==='boolean')out[k]=r[k] as boolean;
  if(typeof r.mobile==='boolean')out.mobile=r.mobile;
  if(motionPresets.some(v=>v===r.preset))out.preset=r.preset as SiteMotionSettings['preset'];
  if(motionSpeeds.some(v=>v===r.speed))out.speed=r.speed as SiteMotionSettings['speed'];
  const pages=record(r.pageRules),sections=record(r.sectionEffects);
  for(const key of motionPages)if(typeof pages[key]==='boolean')out.pageRules[key]=pages[key] as boolean;
  for(const key of motionSections)if(motionEffects.some(v=>v===sections[key]))out.sectionEffects[key]=sections[key] as MotionEffect;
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
  const d=fd.getAll('durationMs'),s=fd.getAll('staggerMs');if(d.length!==1||s.length!==1||typeof d[0]!=='string'||typeof s[0]!=='string'||!/^\d{1,4}$/.test(d[0])||!/^\d{1,3}$/.test(s[0]))return null;
  const duration=Number(d[0]),stagger=Number(s[0]);if((duration!==0&&(duration<250||duration>1400))||stagger>150)return null;
  result.durationMs=duration;result.staggerMs=stagger;return result;
}
