// Local source and policy regression tests. No Firebase writes, network or production credentials.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..');let checks=0;
const check=(value,message)=>{assert.ok(value,message);checks++;};
function load(rel,mocks={}){
 const source=fs.readFileSync(path.join(root,rel),'utf8');
 const compiled=ts.transpileModule(source,{fileName:rel,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX},reportDiagnostics:true});
 const errs=(compiled.diagnostics||[]).filter(d=>d.category===ts.DiagnosticCategory.Error);assert.equal(errs.length,0,rel);
 const mod={exports:{}};new Function('require','module','exports',compiled.outputText)(name=>{if(Object.hasOwn(mocks,name))return mocks[name];throw Error('Unmocked module '+name+' in '+rel);},mod,mod.exports);return mod.exports;
}
async function main(){
 const slugify=s=>s.toLowerCase().replace(/[^a-z0-9\s-]/g,'').trim().replace(/\s+/g,'-');
 const policy=load('lib/student-portfolio-policy.ts');
 const project={title:'Store design',student:'Student A',course:'Shopify',summary:'Store prototype',consent:true,published:true,hasImage:true};
 check(policy.isPublicProject(policy.readStudentProject('p1',project)),'legacy published project');
 for(const extra of [{archived:true},{published:false},{consent:false},{hasImage:false}])check(!policy.isPublicProject(policy.readStudentProject('p1',{...project,...extra})),'private project must not appear');
 const search=load('lib/public-search-policy.ts',{'./slug':{slugify},'./service-path':{servicePath:()=>'/services/mock'},'./student-portfolio-policy':policy});
 const entry=search.mapSearchRecord('student-projects','p1',project);
 check(entry?.path==='/student-portfolio/p1','student project search URL');
 check(search.rankedSearch([entry],'Shopify','student-projects').length===1,'course keyword searchable');
 check(search.mapSearchRecord('student-projects','p1',{...project,archived:true})===null,'archived search excluded');
 check(search.mapSearchRecord('student-projects','p1',{...project,consent:false})===null,'no-consent search excluded');
 check(search.mapSearchRecord('courses','c1',{title:'Private course',slug:'private-course',hidden:true})===null,'draft course search excluded');
 const records=[{id:'c1',title:'Public course',slug:'public-course',summary:'Public copy',topics:'SECRET PRIVATE SYLLABUS',admissionOpen:true,order:1},{id:'c2',title:'Draft course',slug:'draft-course',hidden:true,admissionOpen:true},{id:'c3',title:'Legacy course',topics:'PRIVATE',order:3}];
 const reads=[];const doc=(record,fields)=>({id:record.id,data:()=>fields?Object.fromEntries(fields.filter(k=>Object.hasOwn(record,k)).map(k=>[k,record[k]])):Object.fromEntries(Object.entries(record).filter(([k])=>k!=='id'))});
 const collection={select:(...fields)=>({get:async()=>{reads.push({kind:'select',fields});return {docs:records.map(r=>doc(r,fields))};}}),where:(key,operator,value)=>({get:async()=>{reads.push({kind:'where',key,value});const docs=records.filter(r=>r[key]===value).map(r=>doc(r));return {empty:!docs.length,docs};}}),doc:id=>({get:async()=>{reads.push({kind:'doc',id});return doc(records.find(r=>r.id===id));}})};
 const content=load('lib/content.ts',{'./course-image-policy':load('lib/course-image-policy.ts'),'react':{cache:fn=>fn},'./seo-fields':{readSeoFields:()=>({})},'./smart-icons':{readIconFields:()=>({})},'./firebase-admin':{firebaseConfigured:true,adminDb:()=>({collection:()=>collection})},'./slug':{slugify},'./faq-import':{},'./service-path':{},'./service-answers':{},'./home-content':{},'./testimonial-video':{},'./testimonial-visibility':{}});
 const courses=await content.getCourses();check(courses.length===2,'draft excluded from public list');check(!JSON.stringify(courses).includes('PRIVATE'),'catalogue excludes syllabus');check(!reads[0].fields.includes('topics'),'private topics not queried for catalogue');
 reads.length=0;const detail=await content.getCourse('public-course');check(detail?.title==='Public course'&&!Object.hasOwn(detail,'topics'),'public detail excludes private syllabus');check(reads.length===1&&reads[0].kind==='where','indexed detail lookup');
 check(await content.getCourse('draft-course')===undefined,'draft detail unavailable');check((await content.getCourse('legacy-course'))?.title==='Legacy course','legacy URL preserved');
 const writes=[];const ref={collection:()=>ref,doc:()=>ref};const revisions=load('lib/import-revisions.ts',{'firebase-admin/firestore':{FieldValue:{serverTimestamp:()=>0}}});const write=revisions.importRevisionWriter(ref,{create:(r,d)=>writes.push(d)},'courses','admin');
 write('c1',{title:'Old title'});check(writes[0].snapshot.title==='Old title','old value captured');check(writes[0].reason==='bulk-import','revision marker');
 assert.throws(()=>write('c1',{large:'x'.repeat(800001)}),revisions.ImportRevisionLimit);checks++;
 const hero=fs.readFileSync(path.join(root,'components/sections/Hero.tsx'),'utf8');check(!hero.includes('M8 62 L40 14 L72 62 Z'),'glass triangle removed');check(hero.includes('public-hero-portrait')&&hero.includes('photoStyle'),'portrait positioning retained');
 const css=fs.readFileSync(path.join(root,'app/site-motion.css'),'utf8');check(css.includes('data-icon-badge')&&css.includes('--public-icon-hover-fg:#fff'),'shared contrast policy');
 console.log(`${checks} quality stability checks passed (mocked/local, not a production build).`);
}
main().catch(e=>{console.error(e);process.exitCode=1;});
