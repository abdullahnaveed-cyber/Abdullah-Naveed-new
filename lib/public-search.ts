// Server-side only. Projected fields avoid loading images, private contacts and unrelated private fields.
import { adminDb, firebaseConfigured } from './firebase-admin';
import { getRedirectRules } from './url-redirect-store';
import { PUBLIC_PAGES, RECORD_LIMIT, mapSearchRecord, rankedSearch, type SearchEntry, type SearchGroup, type ResultGroup } from './public-search-policy';
const configs = [
  {group:'services',collection:'services',parent:null,fields:['slug','publishDetail','text','description','overview','expertInsight','keyTakeaways','serviceAnswers'],published:'publishDetail'},
  {group:'courses',collection:'courses',parent:'training',fields:['slug','summary','overview','audience','outcomes','delivery'],published:null},
  {group:'articles',collection:'posts',parent:'blog',fields:['description','category','content'],published:'published'},
  {group:'activities',collection:'activities',parent:'activities',fields:['summary','description','category','organization','role'],published:'published'},
  {group:'work',collection:'work',parent:'work-with-me',fields:['summary','category','challenge','strategy','execution','results'],published:null},
  {group:'student-projects',collection:'studentProjects',parent:'training',fields:['student','course','summary','description','consent','hasImage','archived'],published:'published'},
] as const;
const common=['title','visible','hidden','noindex','published','tags'];
export async function findPublicContent(query:string,group:SearchGroup){
  if(!firebaseConfigured)throw Error('Search unavailable');
  const db=adminDb();
  // Use fresh reads and fail closed on errors, rather than serving stale drafts from a cache.
  const [states,redirects]=await Promise.all([Promise.all(PUBLIC_PAGES.map(async ([key,label,path])=>{
    const [page,seo]=await Promise.all([key==='home'?Promise.resolve(null):db.collection('pages').doc(key).get(),key==='home'?db.collection('settings').doc('site').get():db.collection('siteSeo').doc(key).get()]);
    return {key,label,path,allowed:page?.data()?.visible!==false&&seo.data()?.noindex!==true};
  })),getRedirectRules()]);
  const allowed=new Set<string>(states.filter(p=>p.allowed).map(p=>p.key));
  const entries:SearchEntry[]=group==='all'||group==='pages'?states.filter(p=>p.allowed).map(p=>({group:'pages',path:p.path,title:p.label,summary:'',keywords:''})):[];
  const lists=await Promise.all(configs.filter(c=>(group==='all'||c.group===group)&&(!c.parent||allowed.has(c.parent))).map(async c=>{
    const ref=db.collection(c.collection);
    const q=c.published?ref.where(c.published,'==',true):ref;
    const snap=await q.select(...new Set([...common,...c.fields])).limit(RECORD_LIMIT+1).get();
    const items=snap.docs.slice(0,RECORD_LIMIT).flatMap(doc=>{const item=mapSearchRecord(c.group as Exclude<ResultGroup,'pages'>,doc.id,doc.data());return item?[item]:[];});
    return {items,truncated:snap.size>RECORD_LIMIT};
  }));
  for(const list of lists)entries.push(...list.items);
  return {results:rankedSearch(entries,query,group,new Set(redirects.filter(r=>r.enabled).map(r=>r.from))),truncated:lists.some(l=>l.truncated)};
}
