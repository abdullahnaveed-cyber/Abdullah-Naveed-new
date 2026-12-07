import { slugify } from './slug';
import { servicePath } from './service-path';
import { isPublicProject, readStudentProject } from './student-portfolio-policy';
export const SEARCH_GROUPS = ['all','pages','services','courses','articles','activities','work','student-projects'] as const;
export type SearchGroup = typeof SEARCH_GROUPS[number];
export type ResultGroup = Exclude<SearchGroup,'all'>;
export const GROUP_LABELS: Record<SearchGroup,string> = {all:'All results',pages:'Pages',services:'Services',courses:'Courses',articles:'Articles',activities:'Activities',work:'Projects','student-projects':'Student projects'};
export const PUBLIC_PAGES = [['home','Home','/'],['about','About','/about'],['consulting','Consulting','/consulting'],['training','Training','/training'],['activities','Activities','/activities'],['work-with-me','Work with me','/work-with-me'],['blog','Blog','/blog'],['contact','Contact','/contact']] as const;
export const RECORD_LIMIT=200;
export const PAGE_SIZE=12;
export type SearchEntry={group:ResultGroup;path:string;title:string;summary:string;keywords:string};
export type SearchResult=Omit<SearchEntry,'keywords'>;
export const normalize=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const text=(v:unknown,max=3000)=>typeof v==='string'?v.trim().slice(0,max):'';
const plain=(v:unknown,max:number)=>text(v,max).replace(/\s+/g,' ');
export function queryOptions(raw:Record<string,string|string[]|undefined>){
  const query=typeof raw.q==='string'?raw.q.trim().slice(0,120):'';
  const group:SearchGroup=typeof raw.type==='string'&&SEARCH_GROUPS.includes(raw.type as SearchGroup)?raw.type as SearchGroup:'all';
  const n=typeof raw.page==='string'&&/^\d{1,4}$/.test(raw.page)?Number(raw.page):1;
  return {query,group,page:Math.max(1,n),valid:normalize(query).length>=2};
}
export function searchHref(query:string,group:SearchGroup='all',page=1){const p=new URLSearchParams();if(query)p.set('q',query);if(group!=='all')p.set('type',group);if(page>1)p.set('page',String(page));return '/search'+(p.size?'?'+p.toString():'');}
export function isSearchable(d:Record<string,unknown>){return d.hidden!==true&&d.visible!==false&&d.noindex!==true&&d.published!==false;}
export function mapSearchRecord(group:Exclude<ResultGroup,'pages'>,id:string,d:Record<string,unknown>):SearchEntry|null{
  if(!isSearchable(d))return null;
  const title=plain(d.title,300);if(!title)return null;
  let path='',summary='',keywords='';
  switch(group){
    case 'services': if(d.publishDetail!==true)return null;path=servicePath(id,d.slug);summary=plain(d.text||d.description,420);keywords=[text(d.overview),text(d.expertInsight,4000),text(d.keyTakeaways,4000),text(d.serviceAnswers,16000)].join(" ");break;
    case 'courses': {const slug=text(d.slug,1000)||slugify(typeof d.title==='string'?d.title:'')||id;if(!/^[a-z0-9-]{1,120}$/.test(slug))return null;path='/training/'+slug;summary=plain(d.summary,420);keywords=[text(d.overview),text(d.audience),text(d.outcomes),text(d.delivery)].join(' ');break;}
    case 'articles': if(d.published!==true||!/^[a-z0-9-]{1,120}$/.test(id))return null;path='/blog/'+id;summary=plain(d.description,420);keywords=[text(d.category),text(d.content,50000)].join(" ");break;
    case 'activities': if(d.published!==true||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)||id.length>80)return null;path='/activities/'+id;summary=plain(d.summary,420);keywords=[text(d.description),text(d.category),text(d.organization),text(d.role)].join(' ');break;
    case 'work': if(!/^[A-Za-z0-9_-]{1,80}$/.test(id))return null;path='/work-with-me/'+id;summary=plain(d.summary,420);keywords=[text(d.category),text(d.challenge),text(d.strategy),text(d.execution),text(d.results)].join(' ');break;
    case 'student-projects': {const p=readStudentProject(id,d);if(!isPublicProject(p))return null;path='/student-portfolio/'+encodeURIComponent(id);summary=plain(p.summary,420);keywords=[p.student,p.course,text(p.description,5000)].join(' ');break;}
  }
  return path?{group,path,title,summary,keywords:[keywords,text(d.tags,2000)].join(" ")}:null;
}
// Conservative one-edit fallback for title words; no fuzzy expansion of private or body text.
export function oneEdit(a:string,b:string){if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,edits=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++edits>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else {i++;j++;}}return edits+(a.length-i)+(b.length-j)<=1;}
export function rankedSearch(entries:SearchEntry[],query:string,group:SearchGroup,redirects:ReadonlySet<string>=new Set()):SearchResult[]{
  const phrase=normalize(query);if(phrase.length<2)return [];
  const terms=[...new Set(phrase.split(' '))];
  const seen=new Set<string>();
  const ranked=entries.flatMap(e=>{
    if(redirects.has(e.path)||seen.has(e.path)||(group!=='all'&&e.group!==group))return [];
    seen.add(e.path);const title=normalize(e.title),summary=normalize(e.summary),keywords=normalize(e.keywords),all=`${title} ${summary} ${keywords}`;
    if(!terms.every(t=>all.includes(t)))return [];
    const score=(title===phrase?100:0)+(title.includes(phrase)?35:0)+(summary.includes(phrase)?10:0)+terms.reduce((n,t)=>n+(title.includes(t)?8:summary.includes(t)?3:1),0);
    return [{score,result:{group:e.group,path:e.path,title:e.title,summary:e.summary}}];
  });
  // Preserve exact ranking; only offer title typo matches when no exact result exists.
  if(!ranked.length&&terms.length<=4&&terms.every(t=>t.length>=4)){
    const used=new Set<string>();for(const e of entries){if(redirects.has(e.path)||used.has(e.path)||(group!=='all'&&e.group!==group))continue;const words=normalize(e.title).split(' ');if(terms.every(t=>words.some(w=>w.length>=4&&oneEdit(t,w)))){used.add(e.path);ranked.push({score:0,result:{group:e.group,path:e.path,title:e.title,summary:e.summary}});}}
  }
  return ranked.sort((a,b)=>b.score-a.score||a.result.title.localeCompare(b.result.title)||a.result.path.localeCompare(b.result.path)).map(r=>r.result);
}
