/* Apply only small, verified insertions to the user's actual checkout. Run after npm ci. */
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..');
const pages=['home','about','consulting','training','activities','work-with-me','blog','contact'];
function source(name,content){const sf=ts.createSourceFile(name,content,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);if(sf.parseDiagnostics.length)throw Error(`Invalid TSX: ${name}`);return sf;}
function inject(name,content,key){
  const sf=source(name,content);if(sf.statements.some(n=>ts.isExpressionStatement(n)&&ts.isStringLiteral(n.expression)&&n.expression.text==="use client"))throw Error(`Client page requires manual server integration: ${name}`);const marker=`<PublicGeoSection pageKey="${key}" />`;
  if(content.includes(marker)&&content.includes('import { PublicGeoSection } from "@/components/seo/PublicGeoSection";'))return content;
  if(content.includes('PublicGeoSection'))throw Error(`Existing GEO integration is different: ${name}. Review manually.`);
  const fn=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.modifiers?.some(m=>m.kind===ts.SyntaxKind.DefaultKeyword));
  if(!fn?.body)throw Error(`No default page function: ${name}`);
  const returns=fn.body.statements.filter(n=>ts.isReturnStatement(n));
  if(returns.length!==1)throw Error(`Expected one top-level page return: ${name}`);
  let expr=returns[0].expression;while(expr&&ts.isParenthesizedExpression(expr))expr=expr.expression;
  const closing=expr&&(ts.isJsxElement(expr)?expr.closingElement:ts.isJsxFragment(expr)?expr.closingFragment:null);
  if(!closing)throw Error(`Expected JSX page root: ${name}`);
  const pos=closing.getStart(sf);const result='import { PublicGeoSection } from "@/components/seo/PublicGeoSection";\n'+content.slice(0,pos)+`\n      ${marker}\n    `+content.slice(pos);
  source(name,result);return result;
}
function addNav(content){const target='<Link className={btnLight} href="/admin/seo/discovery">Entity & IndexNow</Link>';const addition='<Link className={btnLight} href="/admin/seo/geo">GEO content</Link>';if(content.includes(addition))return content;if(content.includes('/admin/seo/geo')||content.split(target).length!==2)throw Error('Optimization page changed; add GEO content navigation manually.');const result=content.replace(target,target+addition);source('optimization/page.tsx',result);return result;}
function addCron(content){const v=JSON.parse(content);if(v.crons!==undefined&&!Array.isArray(v.crons))throw Error('Invalid existing Vercel cron configuration.');const crons=v.crons??[];if(crons.some(c=>c.path==='/api/cron/indexnow'))return content;return JSON.stringify({...v,crons:[...crons,{path:'/api/cron/indexnow',schedule:'0 5 * * *'}]},null,2)+'\n';}
function install(){const changes=new Map();for(const key of pages){const name=key==='home'?'app/page.tsx':`app/${key}/page.tsx`;const old=fs.readFileSync(path.join(root,name),'utf8'),next=inject(name,old,key);if(old!==next)changes.set(name,next);}const nav='app/admin/(protected)/seo/optimization/page.tsx';const old=fs.readFileSync(path.join(root,nav),'utf8'),next=addNav(old);if(old!==next)changes.set(nav,next);const cron='vercel.json',config=fs.readFileSync(path.join(root,cron),'utf8'),updated=addCron(config);if(updated!==config)changes.set(cron,updated);
// Validate every insertion before changing any file. Git is the rollback mechanism for I/O failures.
if(process.argv.includes('--check')){console.log('Preflight passed; files to update:',[...changes.keys()]);return;}
for(const [name,value] of changes)fs.writeFileSync(path.join(root,name),value);console.log('Release 04E integration complete:',[...changes.keys()]);}
module.exports={inject,addNav,addCron};if(require.main===module){try{install();}catch(e){console.error(e.message);process.exitCode=1;}}
