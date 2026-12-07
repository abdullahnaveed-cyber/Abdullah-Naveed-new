const attr=(tag,key)=>tag.match(new RegExp('(?:^|\\s)'+key+'\\s*=\\s*["\']([^"\']*)["\']','i'))?.[1]??'';
const tags=(html,name)=>html.match(new RegExp('<'+name+'\\b[^>]*>','gi'))??[];
export function sameOriginPath(raw,origin){try{const u=new URL(raw);if(u.origin!==origin||u.username||u.password||u.search||u.hash||/^\/(?:admin|api|media|cv|faq)(?:\/|$)/i.test(u.pathname))return null;return u.pathname;}catch{return null;}}
export function extractSitemap(xml){return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map(m=>m[1].replace(/&amp;/g,'&'));}
export function inspectHtml(html){
 const source=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'');
 const h1=tags(source,'h1').length,images=tags(source,'img'),missingAlt=images.filter(t=>!/(?:^|\s)alt\s*=/i.test(t)).length,notes=[];
 if(h1!==1)notes.push(`Expected one H1; found ${h1}`);if(missingAlt)notes.push(`${missingAlt} image(s) lack an alt attribute`);
 const ids=[...source.matchAll(/\sid=["']([^"']+)["']/gi)].map(m=>m[1]);if(new Set(ids).size!==ids.length)notes.push('Duplicate HTML IDs');
 const schemas=[...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
 return {title:/<title\b[^>]*>\s*[^<]+<\/title>/i.test(source),lang:!!attr(tags(source,'html')[0]??'','lang'),main:tags(source,'main').length===1,canonical:attr(tags(source,'link').find(t=>attr(t,'rel').split(/\s+/).includes('canonical'))??'','href'),noindex:tags(source,'meta').some(t=>attr(t,'name').toLowerCase()==='robots'&&/\bnoindex\b/i.test(attr(t,'content'))),jsonLd:schemas.every(m=>{try{const x=JSON.parse(m[1]);return x!==null&&typeof x==='object';}catch{return false;}}),inlineImages:(source.match(/data:image\/(?:jpeg|png|webp);base64,/g)??[]).length,notes};
}
