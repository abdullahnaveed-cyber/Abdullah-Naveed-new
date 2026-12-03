import { readSeoFields, seoPages } from './seo-fields';
export type AuditInput={key:string;values:Record<string,unknown>|null};
export function auditListings(inputs:AuditInput[]){
 const rows=seoPages.map(page=>{
  const found=inputs.find(i=>i.key===page.key), available=found?.values!=null;
  const seo=readSeoFields(found?.values??{});
  const customTitle=seo.seoTitle??'',customDescription=seo.seoDescription??'';
  return {key:page.key,label:page.label,path:page.path,available,noindex:page.key==='cv'||page.key==='faq'||found?.values?.noindex===true,customTitle,customDescription,review:available?[...(!customTitle?['Custom title missing (uses fallback)']:[]),...(!customDescription?['Custom description missing (uses fallback)']:[]),...(customTitle.length>60?['Review title length']:[]),...(customDescription.length>160?['Review description length']:[])]:[]};
 });
 for(const row of rows){
  if(!row.available)continue;
  const normalize=(s:string)=>s.trim().replace(/\s+/g,' ').toLowerCase();
  if(row.customTitle&&rows.some(other=>other.available&&other.key!==row.key&&normalize(other.customTitle)===normalize(row.customTitle)))row.review.push('Duplicate custom title');
  if(row.customDescription&&rows.some(other=>other.available&&other.key!==row.key&&normalize(other.customDescription)===normalize(row.customDescription)))row.review.push('Duplicate custom description');
 }
 return rows;
}
