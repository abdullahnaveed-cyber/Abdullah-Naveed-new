const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const store = new Map(); let auth = true, failWrite = false, seq = 0, invalidations = 0;
const tables = key => { if (!store.has(key)) store.set(key, new Map()); return store.get(key); };
const snapshot = (id, data) => ({id, exists: data !== undefined, data: () => data});
const db = {collection(key) { const rows=tables(key); return {
  get: async()=>({docs:[...rows].map(([id,data])=>snapshot(id,data))}),
  doc(id) { return {get:async()=>snapshot(id, rows.get(id)), set:async(data,opts)=>{if(failWrite)throw Error('write failed');rows.set(id,opts?.merge?{...rows.get(id),...data}:data)},create:async(data)=>{if(failWrite)throw Error('write failed');if(rows.has(id))throw Object.assign(Error('duplicate'),{code:6});rows.set(id,data)},delete:async()=>rows.delete(id)}; },
  add:async data=>{if(failWrite)throw Error('write failed');const id=`record-${++seq}`;rows.set(id,data);return {id};}
}; }};
const mods = new Map();
function load(file) {
  let abs=path.resolve(root,file);if(!fs.existsSync(abs))abs+='.ts';if(mods.has(abs))return mods.get(abs).exports;
  const m={exports:{}};mods.set(abs,m);
  const code=ts.transpileModule(fs.readFileSync(abs,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const req=id=>{
    if(id==='next/cache')return {revalidatePath(){invalidations++}};
    if(id==='next/navigation')return {redirect(url){throw Object.assign(Error('redirect'),{url})}};
    if(id==='firebase-admin/firestore')return {FieldValue:{serverTimestamp:()=>123}};
    if(id.endsWith('/admin-auth'))return {requireAdmin:async()=>{if(!auth)throw Error('Unauthorized')}};
    if(id.endsWith('/firebase-admin'))return {adminDb:()=>db,firebaseConfigured:true};
    if(id.endsWith('/settings'))return {getSettings:async()=>tables("settings").get("site")||{}};
    if(id.endsWith('/activities'))return {publicHttps:v=>/^https:\/\//.test(v)};
    
    if(id.startsWith('@/'))return load(id.slice(2));
    if(id.startsWith('.'))return load(path.relative(root,path.resolve(path.dirname(abs),id)));
    return require(id);
  };
  new Function('require','module','exports',code)(req,m,m.exports);return m.exports;
}
const {saveItem}=load('app/admin/(protected)/content/actions.ts');
const {collections}=load('lib/admin-collections.ts');
function fd(key, intent='another', values={}) {
 const f=new FormData();f.set('collection',key);f.set('saveIntent',intent);
 for(const field of collections[key].fields){if(field.required){let v=field.name==='slug'?'test-slug':field.type==='date'?'2026-01-01':field.type==='select'?field.options[0]:field.type==='image'?'data:image/png;base64,YQ==':field.name==='url'?'https://example.com/cv':field.name==='group'?'current':'Test';f.set(field.name,v)}}
 for(const [k,v] of Object.entries(values))f.set(k,v);return f;
}
async function location(f) { try {const result=await saveItem(f);assert.fail(`Expected redirect, got ${JSON.stringify(result)}`);}catch(e){if(e.url)return e.url;throw e;} }

const {testimonialVideo,videoRatio,videoLayouts,videoShapes}=load('lib/testimonial-video.ts');
const {testimonialStatus}=load('lib/testimonial-visibility.ts');
const {getAudienceTestimonials}=load('lib/content.ts');
const square=videoLayouts[0], adapt=videoLayouts[1];
(async()=>{
 const mp4='https://cdn.example.com/student.mp4?download=1';
 const youtube='https://www.youtube.com/watch?v=AbCdEf12345';
 const short='https://www.youtube.com/shorts/AbCdEf12345';
 assert.equal(testimonialVideo(mp4).kind,'file');
 assert.equal(testimonialVideo('https://cdn.example.com/student.WEBM').kind,'file');
 assert.equal(testimonialVideo(youtube).src,'https://www.youtube-nocookie.com/embed/AbCdEf12345');
 assert.equal(testimonialVideo('https://youtu.be/AbCdEf12345').kind,'youtube');
 assert.equal(testimonialVideo(short).ratio,9/16);
 assert.equal(testimonialVideo('https://vimeo.com/123456789/secret123').src,'https://player.vimeo.com/video/123456789?dnt=1&h=secret123');
 assert.equal(testimonialVideo('https://player.vimeo.com/video/123456789?h=abc').kind,'vimeo');
 assert.equal(testimonialVideo('https://youtube.com.evil.example/watch?v=AbCdEf12345').kind,'link');
 assert.equal(testimonialVideo('https://drive.google.com/file/d/123/view').kind,'link');
 for(const url of ['javascript:alert(1)','http://cdn.example.com/test.mp4','https://user:pass@cdn.example.com/a.mp4','https://cdn.example.com:123/a.mp4','//cdn.example.com/a.mp4','https://a.example/a b.mp4','<iframe src="https://youtube.com">'])assert.equal(testimonialVideo(url),undefined,url);
 assert.equal(videoRatio(undefined,undefined,16/9),1);
 assert.equal(videoRatio(square,'Portrait (9:16)',16/9,9/16),1);
 for(const ratio of [9/16,1,16/9,4/3,2.2])assert.equal(videoRatio(adapt,'Automatic',1,ratio),ratio);
 assert.equal(videoRatio(adapt,'Automatic',9/16),9/16);
 assert.equal(videoRatio(adapt,'Portrait (9:16)',16/9),9/16);
 assert.equal(videoRatio(adapt,'Landscape (16:9)',1),16/9);
 assert.equal(videoRatio(adapt,'Square (1:1)',16/9),1);
 assert.equal(videoRatio(adapt,'Classic (4:3)',16/9),4/3);
 assert.equal(videoRatio(adapt,'Automatic',0,Infinity),1);
 assert.equal(testimonialStatus({name:'Student',videoUrl:mp4}),'visible');
 assert.equal(testimonialStatus({name:'Student',quote:'Written feedback'}),'visible');
 assert.equal(testimonialStatus({name:'Student',videoUrl:mp4,hidden:true}),'hidden');
 assert.equal(testimonialStatus({name:'Student',quote:' ',videoUrl:'javascript:alert(1)'}),'incomplete');
 assert.equal(testimonialStatus({name:'',videoUrl:mp4}),'incomplete');
 assert.equal(collections.testimonials.fields.find(f=>f.name==='videoLayout').options[0],square);
 assert.deepEqual(collections.testimonials.fields.find(f=>f.name==='videoShape').options,[...videoShapes]);
 let url=await location(fd('testimonials','save',{name:'Student A',audience:'student',videoUrl:mp4,videoLayout:adapt,videoShape:'Automatic',tags:'Student'}));
 const id=url.split('/').pop().split('?')[0];
 assert.equal(tables('testimonials').get(id).videoLayout,adapt);
 assert.equal(tables('testimonials').get(id).quote,'');
 assert.equal(tables('testimonials').get(id).tags,'Student');
 await location(fd('testimonials','another',{name:'Student B',audience:'student',quote:'Feedback',videoUrl:short,videoLayout:square,videoShape:'Portrait (9:16)'}));
 await location(fd('testimonials','save',{name:'Client',quote:'Written testimonial'}));
 assert((await saveItem(fd('testimonials','save',{name:'Blank'}))).error);
 assert((await saveItem(fd('testimonials','save',{name:'Bad',videoUrl:'https://bad.example:123/a.mp4'}))).error);
 assert((await saveItem(fd('testimonials','save',{name:'Bad',videoUrl:mp4,videoLayout:'invalid'}))).error);
 const data=await getAudienceTestimonials();
 assert.equal(data.student.length,2);assert.equal(data.client.length,1);assert.equal(data.student[0].videoUrl,mp4);assert.equal(data.student[0].videoLayout,adapt);assert.equal(data.client[0].videoLayout,square);
 auth=false;await assert.rejects(()=>saveItem(fd('testimonials','save',{videoUrl:mp4})),/Unauthorized/);
 let count=0;function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory()){if(!['node_modules','.git','.next'].includes(e.name))walk(p);}else if(/\.tsx?$/.test(p)&&!p.endsWith('.d.ts')){const out=ts.transpileModule(fs.readFileSync(p,'utf8'),{reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});assert(!out.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error),p);count++;}}}walk(root);
 const component=fs.readFileSync(path.join(root,'components/sections/TestimonialVideo.tsx'),'utf8');assert(component.includes('onLoadedMetadata')&&component.includes('!active ?')&&component.includes('playsInline'));
 const css=fs.readFileSync(path.join(root,'components/sections/testimonial-video.module.css'),'utf8');require('postcss').parse(css);assert(css.includes('object-fit: contain'));
 console.log(`PASS: video URL/provider allowlist, square/adapt ratios, metadata logic, visibility, admin save and Save & Add Another, public reader, authorization, CSS parse, ${count} TS/TSX syntax checks (mock Firestore).`);
})().catch(e=>{console.error(e);process.exitCode=1});
