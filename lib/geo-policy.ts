import { parseServiceAnswers, serviceReferences } from './service-answers';
export const GEO_PAGES = [
  ['home','Homepage','/'], ['about','About','/about'], ['consulting','Consulting','/consulting'],
  ['training','Training','/training'], ['activities','Activities','/activities'],
  ['work-with-me','Work With Me','/work-with-me'], ['blog','Blog','/blog'], ['contact','Contact','/contact'],
] as const;
export type GeoKey = typeof GEO_PAGES[number][0];
export const isGeoKey = (key: unknown): key is GeoKey => GEO_PAGES.some(p=>p[0]===key);
export type GeoContent = { published:boolean; heading:string; summary:string; takeaways:string; answers:string; references:string };
const limits = {heading:120,summary:3000,takeaways:3000,answers:34000,references:10020} as const;
export function readGeoContent(raw:Record<string,unknown>={}):GeoContent {
  const result:GeoContent={published:raw.published===true,heading:'',summary:'',takeaways:'',answers:'',references:''};
  for(const key of Object.keys(limits) as (keyof typeof limits)[]) {
    const v=raw[key]; if(typeof v==='string'&&v.length<=limits[key])result[key]=v.trim();
  }
  return result;
}
export function parseGeoContent(fd:FormData):GeoContent {
  const raw:Record<string,unknown>={published:fd.get('published')==='on'};
  for(const key of Object.keys(limits) as (keyof typeof limits)[]) {
    const v=fd.get(key); if(typeof v!=='string'||v.length>limits[key])throw Error(`Invalid or oversized ${key}.`);raw[key]=v;
  }
  const data=readGeoContent(raw);const answers=parseServiceAnswers(data.answers);
  if(answers.error)throw Error(answers.error.replace(/service /g,''));
  const takeaways=data.takeaways.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
  if(takeaways.length>20||takeaways.some(v=>v.length>300))throw Error('Use up to 20 takeaways of 300 characters each.');
  const rows=data.references.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
  const refs=serviceReferences(data.references);
  if(rows.length>20||rows.some(v=>v.length>500)||refs.length!==new Set(rows).size)throw Error('Use up to 20 valid HTTPS reference URLs of 500 characters each.');
  data.takeaways=[...new Set(takeaways)].join('\n');data.references=refs.join('\n');
  if(data.published&&(!data.heading||!(data.summary||data.takeaways||data.answers||data.references)))throw Error('Add a heading and meaningful content before publishing.');
  return data;
}
export function publicGeo(raw:Record<string,unknown>={}) {
  const d=readGeoContent(raw);if(!d.published||!d.heading||!(d.summary||d.takeaways||d.answers||d.references))return null;
  return {heading:d.heading,summary:d.summary,takeaways:d.takeaways.split('\n').filter(Boolean),answers:parseServiceAnswers(d.answers).items,references:serviceReferences(d.references)};
}
export function publicGeoChanged(before:Record<string,unknown>,after:Record<string,unknown>) {
  return JSON.stringify(publicGeo(before))!==JSON.stringify(publicGeo(after));
}
export function pendingRevision(raw:Record<string,unknown>) {
  return typeof raw.notificationRevision==='string'&&raw.notificationRevision!==raw.notifiedRevision?raw.notificationRevision:null;
}
