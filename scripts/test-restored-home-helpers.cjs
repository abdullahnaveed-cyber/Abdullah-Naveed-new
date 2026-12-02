const fs=require('node:fs');
const ts=require('typescript');
const assert=require('node:assert/strict');
function load(file,deps={}) {
 const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
 assert.equal(out.diagnostics.length,0);
 const mod={exports:{}};
 new Function('require','module','exports',out.outputText)(id=>{if(id in deps)return deps[id];throw Error('Unexpected dependency: '+id)},mod,mod.exports);
 return mod.exports;
}
(async()=>{
 const {buildProblemItems}=load('lib/problems.ts');
 const cards={business:[{title:'Saved title',text:'Saved copy',icon:'target',iconUrl:'https://example.test/icon.svg'}],students:[]};
 assert.deepEqual(buildProblemItems({...cards,source:'firestore'},{biz1Title:'Old visual editor title'}),cards);
 assert.equal(buildProblemItems({...cards,source:'fallback'},{biz1Title:'Legacy title'}).business[0].title,'Legacy title');
 let auth=0, writes=[],paths=[];
 const ref={}; const db={collection:()=>({doc:()=>ref}),runTransaction:async fn=>fn({get:async r=>{assert.equal(r,ref);return {data:()=>({homeHidden:'about,testimonials,faq'})}},set:(r,v,o)=>writes.push([r,v,o])})};
 const {showHomeTestimonials}=load('app/admin/(protected)/home/actions.ts',{'next/cache':{revalidatePath:(...a)=>paths.push(a)},'firebase-admin/firestore':{FieldValue:{serverTimestamp:()=>123}},'@/lib/admin-auth':{requireAdmin:async()=>{auth++}},'@/lib/firebase-admin':{adminDb:()=>db},'@/lib/home-layout':{HOME_SECTIONS:[]}});
 await showHomeTestimonials();assert.equal(auth,1);assert.deepEqual(writes,[[ref,{homeHidden:'about,faq',updatedAt:123},{merge:true}]]);assert.deepEqual(paths,[['/','layout'],['/admin/content/testimonials']]);
 console.log('PASS: problem cards use saved database content, legacy fallback still works, testimonial enable preserves other hidden sections, admin authentication and merge write verified (mock).');
})().catch(e=>{console.error(e);process.exitCode=1});
