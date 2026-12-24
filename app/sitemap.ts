import { readProfitVisibility } from '@/lib/profit-suite';
import type { MetadataRoute } from "next";
import { NOINDEX, SITE_URL } from "@/data/site";
import { getPosts } from "@/lib/blog";
import { getCourses, getWork, getServicePages } from "@/lib/content";
import { getActivities } from "@/lib/activities";
import { getPage } from "@/lib/pages";
import { pageNoindex } from "@/lib/page-seo";
import { firebaseConfigured } from "@/lib/firebase-admin";
import { getRedirectRules } from "@/lib/url-redirect-store";
import { publicDynamicPages } from "@/lib/dynamic-page-store";
import { pagePath } from "@/lib/dynamic-page-policy";
import { getPublicStudentProjects } from "@/lib/student-portfolio";
import { listBooks } from "@/lib/books";
import { listResources } from "@/lib/resources";

export const revalidate = 3600;
const guardedPages = ['about','consulting','training','work-with-me','blog','contact','books','resources','apply','activities','testimonials','newsletter'] as const;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (NOINDEX) return [];
  const [posts,courses,activities,work,servicePages,visibility,profitPage] = await Promise.all([getPosts(),getCourses(),getActivities(),getWork(),getServicePages(),Promise.all(guardedPages.map(async key=>[key,(await getPage(key))?.visible !== false] as const)),getPage("profit-calculator")]);
  const visible = new Map<string,boolean>(visibility);
  const allow=(key:string)=>visible.get(key)!==false;
  const paths = new Set<string>(['','/privacy','/terms']);
  if(readProfitVisibility(profitPage).publicBusinesses.length > 0)paths.add('/profit-calculator');
  for(const key of guardedPages)if(allow(key))paths.add('/'+key);
  // Empty sections stay out of the sitemap until they have published content.
  if(activities.length>0&&allow('activities'))paths.add('/activities');
  if(posts.length===0)paths.delete('/blog');
  // Work detail pages use opaque Firestore IDs and the collection also holds
  // private resume-* records; never advertise them in the sitemap. The
  // /work-with-me listing page itself is included above.
  if(allow('activities'))for(const a of activities)if(/^[a-z0-9-]{1,80}$/.test(a.slug))paths.add('/activities/'+a.slug);
  if(allow('blog'))for(const p of posts)if(/^[a-z0-9-]+$/.test(p.slug))paths.add('/blog/'+p.slug);
  if(allow('training'))for(const c of courses)if(c.slug&&c.title.trim())paths.add('/training/'+encodeURIComponent(c.slug));
  if(allow('training')&&!(await pageNoindex('training'))){
    const projects=await getPublicStudentProjects();
    if(projects.length){paths.add('/student-portfolio');for(const p of projects)paths.add('/student-portfolio/'+encodeURIComponent(p.id));}
  }
  for(const service of servicePages)if(!service.noindex)paths.add(service.detailPath);
  if(allow('books'))for(const b of await listBooks(true))paths.add('/books/'+encodeURIComponent(b.slug||b.id));
  if(allow('resources'))for(const r of await listResources(true))paths.add('/resources/'+encodeURIComponent(r.slug||r.id));
  // Testimonials/newsletter are noindex utility pages — never advertise them.
  paths.delete('/testimonials');paths.delete('/newsletter');
  const mainPages = [['home',''],['privacy','/privacy'],['terms','/terms'],['activities','/activities'],...guardedPages.map(k=>[k,'/'+k])] as const;
  await Promise.all(mainPages.map(async ([key,path])=>{if(await pageNoindex(key))paths.delete(path);}));
  for(const page of await publicDynamicPages()){const url=pagePath(page.slug);if(page.noindex)paths.delete(url);else paths.add(url);}
  // Avoid advertising URLs whose active redirect rule points elsewhere.
  if(firebaseConfigured && process.env.URL_REDIRECTS_DISABLED!=="true"){
    const redirects=await getRedirectRules();
    for(const rule of redirects)if(rule.enabled)paths.delete(rule.from==='/'?'':rule.from);
  }
  return Array.from(paths,url=>({url:SITE_URL+url}));
}
