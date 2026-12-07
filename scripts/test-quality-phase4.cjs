// Offline regression checks: simulated Firestore and actual route handlers, no external writes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..');let count=0;
const check=(v,m)=>{assert.ok(v,m);count++;};
function load(rel,mocks={}){const output=ts.transpileModule(fs.readFileSync(path.join(root,rel),'utf8'),{fileName:rel,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX},reportDiagnostics:true});assert.equal((output.diagnostics||[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,rel);const m={exports:{}};new Function('require','module','exports',output.outputText)(k=>{if(Object.hasOwn(mocks,k))return mocks[k];throw Error('Unmocked '+k+' in '+rel);},m,m.exports);return m.exports;}
(async()=>{
 const image=load('lib/course-image-policy.ts'),list=load('lib/admin-list-policy.ts'),usage=load('lib/media-usage-policy.ts');
 // Minimal signature fixture. These checks do not certify image pixel decoding.
 const jpeg='data:image/jpeg;base64,'+Buffer.from([255,216,255,224,0,1,255,217]).toString('base64');
 const bad='data:image/jpeg;base64,'+Buffer.from('not an image').toString('base64');
 check(image.courseImageSource('course1',jpeg)==='/api/course-image/course1','uploaded cover URL');
 check(image.decodeCourseImage(jpeg)?.mime==='image/jpeg','JPEG signature');
 check(image.decodeCourseImage(bad)===null,'reject invalid signature');
 check(image.decodeCourseImage('data:image/svg+xml;base64,AAAA')===null,'reject SVG');
 check(image.decodeCourseImage('data:image/jpeg;base64,'+'A'.repeat(700001))===null,'size cap');
 check(image.courseImageSource('bad/id',jpeg)===undefined,'invalid ID');
 check(image.courseImageSource('course1','https://example.test/cover.jpg')==='https://example.test/cover.jpg','legacy https');
 check(image.courseImageSource('course1','/covers/cover.jpg')==='/covers/cover.jpg','local path');
 for(const x of ['javascript:alert(1)','//example.test/a','https://u:p@example.test/a','data:image/svg+xml;base64,AAAA','/\\evil.test/a'])check(image.courseImageSource('course1',x)===undefined,'unsafe legacy image');
 check(image.publicCourseVisible({})===true,'legacy visibility');for(const d of [{hidden:true},{visible:false},{published:false}])check(!image.publicCourseVisible(d),'draft privacy');
 let records={course1:{title:'Visible',image:jpeg},draft:{title:'Draft',image:jpeg,published:false},bad:{title:'Bad',image:bad},empty:{title:'',image:jpeg}};let reads=0;
 const db={collection:key=>{assert.equal(key,'courses');return {doc:id=>({get:async()=>{reads++;return {data:()=>records[id]};}})}}};
 const route=load('app/api/course-image/[id]/route.ts',{'@/lib/course-image-policy':image,'@/lib/firebase-admin':{adminDb:()=>db,firebaseConfigured:true}});
 const req=new Request('https://example.test/api/course-image/course1');const get=id=>route.GET(req,{params:Promise.resolve({id})});
 const r=await get('course1');check(r.status===200,'public image');check(r.headers.get('content-type')==='image/jpeg','typed');check(r.headers.get('cache-control').includes('no-store'),'no cache');check(r.headers.get('cross-origin-resource-policy')==='same-origin','same origin');check(Buffer.from(await r.arrayBuffer()).equals(image.decodeCourseImage(jpeg).bytes),'original bytes');
 for(const id of ['draft','bad','empty','missing','bad/id'])check((await get(id)).status===404,'private/invalid/missing blocked');
 records.course1.hidden=true;check((await get('course1')).status===404,'recheck visibility per request');
 check(list.ADMIN_LIST_PAGE_SIZE===40,'bounded page');check(list.listFields('courses').includes('summary'),'course label data');check(!list.listFields('courses').includes('image'),'course list avoids images');check(!list.listFields('courses').includes('topics'),'no private topics');check(!list.listFields('services').includes('richBody'),'no rich body');check(list.listFields('testimonials').includes('videoUrl'),'preserve video status');check(list.supportsPagedList('testimonials')===false,'preserve global rating summary');check(list.supportsPagedList('activityPhotos'),'gallery paging');check(list.listFields('__proto__')===null,'safe collection');check(!list.listCursor('../bad'),'bad cursor');check(list.adminListHref('courses',true,'id+1').includes('after=id%2B1'),'encoded cursor');
 check(usage.usageCollection('courses'),'allowed media scan');check(!usage.usageCollection('leads'),'private unrelated collection excluded');check(!usage.usageCollection('__proto__'),'invalid collection');check(usage.matchingFields('courses',{image:jpeg,iconUrl:jpeg},jpeg).length===2,'exact copies');check(usage.matchingFields('courses',{image:jpeg+'a'},jpeg).length===0,'different content');check(usage.matchingFields('courses',{image:''},'').length===0,'empty asset');check(usage.usageRecordHref('studentProjects','p1').endsWith('?edit=p1'),'student link');
 // Exercise public list projections and filtering with a query fixture.
 const data={courses:[{id:'c',title:'Course',slug:'course',image:jpeg,topics:'SECRET',order:1},{id:'d',title:'Draft',hidden:true,image:jpeg}],services:[{id:'s',title:'Consulting',text:'Public',showConsulting:true,publishDetail:true,richBody:'PRIVATE_BODY'},{id:'x',title:'Hidden',showConsulting:false}],faqs:[{id:'f',q:'Public FAQ',a:'Answer',showTraining:true},{id:'p',q:'Private FAQ',a:'Secret',showTraining:false}]};
 const calls=[];function query(key,filter,fields){return {where:(f,op,v)=>query(key,[f,v],fields),select:(...f)=>query(key,filter,f),get:async()=>{calls.push({key,filter,fields});const docs=(data[key]||[]).filter(d=>!filter||d[filter[0]]===filter[1]).map(d=>({id:d.id,data:()=>fields?Object.fromEntries(fields.filter(k=>Object.hasOwn(d,k)).map(k=>[k,d[k]])):d}));return {docs,empty:!docs.length};}};}
 const content=load('lib/content.ts',{'react':{cache:f=>f},'./course-image-policy':image,'./seo-fields':{readSeoFields:()=>({})},'./smart-icons':{readIconFields:()=>({})},'./firebase-admin':{firebaseConfigured:true,adminDb:()=>({collection:key=>query(key)})},'./slug':{slugify:s=>s.toLowerCase().replace(/\s+/g,'-')},'./faq-import':{},'./service-path':{servicePath:id=>'/services/'+id},'./service-answers':{},'./home-content':{},'./testimonial-video':{},'./testimonial-visibility':{}});
 const courses=await content.getCourses();check(courses.length===1,'public catalogue');check(courses[0].image==='/api/course-image/c','base64 omitted');check(!JSON.stringify(courses).includes('SECRET'),'private syllabus not serialized');
 const services=await content.getServices('consulting');check(services.length===1&&services[0].title==='Consulting','consulting filter');check(calls.at(-1).filter[0]==='showConsulting','DB filter');check(!calls.at(-1).fields.includes('richBody'),'projected service fields');
 const faqs=await content.getFaqs('training');check(faqs.length===1&&faqs[0].q==='Public FAQ','FAQ filters');
 const config=(await import(path.join(root,'next.config.mjs'))).default;const headers=(await config.headers())[0].headers;check(headers.some(h=>h.key==='Content-Security-Policy'&&h.value.includes("object-src 'none'")),'baseline CSP');check(headers.some(h=>h.key==='X-Content-Type-Options'),'existing nosniff');
 console.log(`${count} Phase 4 offline checks passed. No live Firestore, network or Next.js production build exercised.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
