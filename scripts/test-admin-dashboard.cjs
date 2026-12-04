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
  doc(id=`revision-${++seq}`) { return {key,id,collection:name=>db.collection(`${key}/${id}/${name}`),get:async()=>snapshot(id, rows.get(id)), set:async(data,opts)=>{if(failWrite)throw Error('write failed');rows.set(id,opts?.merge?{...rows.get(id),...data}:data)},create:async(data)=>{if(failWrite)throw Error('write failed');if(rows.has(id))throw Object.assign(Error('duplicate'),{code:6});rows.set(id,data)},delete:async()=>rows.delete(id)}; },
  add:async data=>{if(failWrite)throw Error('write failed');const id=`record-${++seq}`;rows.set(id,data);return {id};}
}; }, async runTransaction(fn){const writes=[];const result=await fn({get:r=>r.get(),update:(r,d)=>writes.push([r,d,"update"]),create:(r,d)=>writes.push([r,d,"create"])});if(failWrite)throw Error("write failed");for(const [r,d,mode] of writes){if(mode==="create")await r.create(d);else await r.set(d,{merge:true});}return result;} };
const mods = new Map();
function load(file) {
  let abs=path.resolve(root,file);if(!fs.existsSync(abs))abs+='.ts';if(mods.has(abs))return mods.get(abs).exports;
  const m={exports:{}};mods.set(abs,m);
  const code=ts.transpileModule(fs.readFileSync(abs,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const req=id=>{
    if(id==='next/cache')return {revalidatePath(){invalidations++}};
    if(id==='next/navigation')return {redirect(url){throw Object.assign(Error('redirect'),{url})}};
    if(id==='firebase-admin/firestore')return {FieldValue:{serverTimestamp:()=>123}};
    if(id.endsWith('/admin-auth'))return {requireAdmin:async()=>{if(!auth)throw Error('Unauthorized');return {uid:"admin"}}};
    if(id.endsWith('/firebase-admin'))return {adminDb:()=>db};
    if(id.endsWith('/activities'))return {publicHttps:v=>/^https:\/\//.test(v)};
    if(id.endsWith('/home-content'))return {safeLink:v=>/^https:\/\//.test(v)};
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
(async()=>{
 for(const key of Object.keys(collections).filter(k=>!['cv','activityPhotos','pages'].includes(k))){
  const target=await location(fd(key, "another", key === "testimonials" ? {quote:"Real feedback fixture"} : {}));assert.match(target,new RegExp(`^/admin/content/${key}/new\\?saved=1&fresh=`));assert.equal(tables(key).size,1,key);
 }
 const regular=await location(fd('services','save',{title:'Second service'}));assert.match(regular,/^\/admin\/content\/services\/record-\d+\?saved=1$/);
 const id=regular.split('/').pop().split('?')[0];const count=tables('services').size;
 const edited=await location(fd('services','another',{id,title:'Changed service'}));assert.match(edited,/\/services\/new\?saved=1&fresh=/);assert.equal(tables('services').size,count);assert.equal(tables('services').get(id).title,'Changed service');
 await location(fd('services','save',{id,title:'Changed service',slug:'custom-service',publishDetail:'on',noindex:'on',overview:'Saved overview',seoTitle:'Independent SEO title'}));assert.equal(tables('services').get(id).publishDetail,true);assert.equal(tables('services').get(id).noindex,true);assert.equal(tables('services').get(id).slug,'custom-service');assert.equal(tables('services').get(id).overview,'Saved overview');assert.equal(tables('services').get(id).seoTitle,'Independent SEO title');
 assert((await saveItem(fd('services','save',{id,slug:'../invalid'}))).error);assert.equal(tables('services').get(id).slug,'custom-service');
 assert((await saveItem(fd('services','another',{title:''}))).error);assert.equal(tables('services').size,count);
 assert((await saveItem(fd('posts'))).error);assert.equal(tables('posts').size,1);
 assert((await saveItem(fd('courses'))).error);assert.equal(tables('courses').size,1);
 const page=await location(fd('pages','another',{slug:'about'}));assert.match(page,/\/pages\/new\?saved=1&fresh=about/);
 const photo=await location(fd('activityPhotos','another',{activitySlug:'test-slug',image:'data:image/png;base64,YQ=='}));assert.match(photo,/\/activityPhotos\/new\?saved=1/);
 const cv=await location(fd('cv'));assert.match(cv,/\/cv\/record-\d+\?saved=1$/);
 // Published feedback must respect the original submitter's privacy preference.
 tables('testimonialSubmissions').set('private',{photoPrivate:true,status:'approved',publishedId:'submission-private',rating:2});
 tables('testimonials').set('submission-private',{name:'Private fixture',quote:'Feedback fixture'});
 const privateEdit=fd('testimonials','save',{id:'submission-private',name:'Private fixture',quote:'Feedback fixture',image:'data:image/png;base64,YQ=='});
 assert.match((await saveItem(privateEdit)).error,/photo is private/);
 assert.equal(tables('testimonials').get('submission-private').image,undefined);
 privateEdit.set('image','');await location(privateEdit);
 tables('testimonialSubmissions').set('public',{photoPrivate:false,status:'approved',publishedId:'submission-public',rating:4});
 tables('testimonials').set('submission-public',{name:'Public fixture',quote:'Feedback fixture'});
 await location(fd('testimonials','save',{id:'submission-public',name:'Public fixture',quote:'Feedback fixture',image:'data:image/png;base64,YQ=='}));
 assert.equal(tables('testimonials').get('submission-public').image,'data:image/png;base64,YQ==');assert.equal(tables('testimonials').get('submission-public').rating,4);
 const bad=new FormData();bad.set('collection','constructor');assert((await saveItem(bad)).error);
 auth=false;await assert.rejects(()=>saveItem(fd('services')),/Unauthorized/);auth=true;
 failWrite=true;const before=invalidations;assert.match((await saveItem(fd('services'))).error,/Could not save/);assert.equal(invalidations,before);assert.equal(tables('services').size,count);
 const form=fs.readFileSync(path.join(root,'components/admin/SaveForm.tsx'),'utf8');assert(form.includes('submitter.value')&&form.includes('submitting.current')&&form.includes('data-image-processing'));
 const newPage=fs.readFileSync(path.join(root,'app/admin/(protected)/content/[collection]/new/page.tsx'),'utf8');assert(newPage.includes('key={`${collection}:${fresh'));
 console.log('PASS: shared create flow, normal Save, edit + another, duplicate/invalid validation, gallery parent, page visibility, legacy CV exception, auth and write failure; form submit intent and remount wiring. Firestore mocked.');
})().catch(e=>{console.error(e);process.exitCode=1});
