export const motionPresets = ['subtle','balanced','expressive'] as const;
export const motionSpeeds = ['fast','normal','slow'] as const;
export type SiteMotionSettings = { enabled:boolean; hero:boolean; reveal:boolean; stagger:boolean; hover:boolean; preset:typeof motionPresets[number]; speed:typeof motionSpeeds[number] };
export const defaultSiteMotion: SiteMotionSettings = {enabled:true,hero:true,reveal:true,stagger:true,hover:true,preset:'expressive',speed:'normal'};
export const motionFlags = ['enabled','hero','reveal','stagger','hover'] as const;
export function normalizeSiteMotion(value:unknown):SiteMotionSettings {
  const r = value && typeof value==='object' && !Array.isArray(value) ? value as Record<string,unknown> : {};
  const out={...defaultSiteMotion};
  for(const k of motionFlags) if(typeof r[k]==='boolean')out[k]=r[k] as boolean;
  if(motionPresets.some(v=>v===r.preset))out.preset=r.preset as SiteMotionSettings['preset'];
  if(motionSpeeds.some(v=>v===r.speed))out.speed=r.speed as SiteMotionSettings['speed'];
  return out;
}
export function parseSiteMotionForm(fd:FormData):SiteMotionSettings|null {
  const preset=fd.get('preset'),speed=fd.get('speed');
  if(!motionPresets.some(v=>v===preset)||!motionSpeeds.some(v=>v===speed))return null;
  const result={...defaultSiteMotion,preset:preset as SiteMotionSettings['preset'],speed:speed as SiteMotionSettings['speed']};
  for(const k of motionFlags){const values=fd.getAll(k);if(values.length>1 || (values.length===1&&values[0]!=='on'))return null;result[k]=values.length===1;}
  return result;
}
