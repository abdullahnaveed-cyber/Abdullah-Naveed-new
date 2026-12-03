import type { ServiceDetail } from "@/data/services";
export function auditServicePages(items: ServiceDetail[]) {
  const norm=(s:string)=>s.trim().replace(/\s+/g," ").toLowerCase();
  return items.map(s=>{const title=s.seoTitle?.trim()||s.title,description=s.seoDescription?.trim()||s.text;const issues:string[]=[];
    if(!s.seoTitle?.trim())issues.push("Custom SEO title missing (uses service name)");
    if(!s.seoDescription?.trim())issues.push("Custom description missing (uses card description)");
    if(title.length>60)issues.push("Review title length");if(description.length>160)issues.push("Review description length");
    if(!s.overview.trim()&&!s.deliverables.length&&!s.process.trim())issues.push("Review detail page content");
    if(s.image&&!s.imageAlt.trim())issues.push("Review image alternative text");
    if(items.some(other=>other.id!==s.id&&norm(other.seoTitle||other.title)===norm(title)))issues.push("Duplicate effective service title");
    if(description&&items.some(other=>other.id!==s.id&&norm(other.seoDescription||other.text)===norm(description)))issues.push("Duplicate effective service description");
    return {id:s.id,title:s.title,path:s.detailPath,noindex:s.noindex,issues};});
}
