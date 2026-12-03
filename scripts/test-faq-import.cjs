/* Pure parser and mock transactional import tests. No real Firebase writes. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
let auth = true, failNext = false, commits = 0, maxWrites = 0;
const regular = new Map([['existing', {q:'Already saved?', a:'Original answer'}]]);
const seo = new Map();
const db = {
  collection(name) { return { name, doc(id) { return { name, id }; } }; },
  async runTransaction(fn) {
    const pending = [];
    const result = await fn({
      get: async col => ({ docs: [...(col.name === 'faqs' ? regular : seo)].map(([id, data]) => ({id, data: () => data})) }),
      create: (ref, data) => pending.push({ref,data})
    });
    if (failNext) { failNext = false; throw Error('Mock write failed'); }
    for (const {ref} of pending) assert(!seo.has(ref.id), 'Existing record must not be overwritten');
    for (const {ref,data} of pending) seo.set(ref.id, data);
    maxWrites = Math.max(maxWrites,pending.length); commits++; return result;
  }
};
const loaded = new Map();
function load(file) {
  const p = path.resolve(root,file);
  if (loaded.has(p)) return loaded.get(p);
  const source = fs.readFileSync(p,'utf8');
  const result = ts.transpileModule(source,{fileName:p,reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}});
  assert.deepEqual(result.diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error),[]);
  const m = {exports:{}}; loaded.set(p,m.exports);
  new Function('require','module','exports',result.outputText)(id => {
    if (id === '@/lib/admin-auth') return {requireAdmin:async()=>{if(!auth)throw Error('Unauthorized');}};
    if (id === '@/lib/firebase-admin') return {adminDb:()=>db};
    if (id === 'firebase-admin/firestore') return {FieldValue:{serverTimestamp:()=>0}};
    if (id === 'next/cache') return {revalidatePath:()=>{}};
    if (id.startsWith('@/')) return load(id.slice(2)+'.ts');
    return require(id);
  },m,m.exports);
  loaded.set(p,m.exports); return m.exports;
}
const {parseFaqRows,detectFaqMapping,FAQ_BATCH_SIZE,validFaqMapping}=load('lib/faq-import.ts');
const {importFaqBatch}=load('app/admin/(protected)/content/faq-import-actions.ts');
(async()=>{
  const rows = [['FAQ list'],['Response','Ignore','Questions'], ...Array.from({length:1250},(_,i)=>[`Answer ${i}`, 'extra', `Question ${i}?`]),['Original?','extra','Already saved'],['Repeat answer','extra','question 1'],['','extra','Incomplete']];
  assert.deepEqual(detectFaqMapping(rows), {question:2,answer:0,order:-1,startRow:3});
  const p=parseFaqRows(rows); assert.equal(p.valid.length,1252); assert.equal(p.invalid.length,1); assert.equal(p.valid[0].order,10); assert.equal(p.valid[1249].order,12500);
  const headerless=parseFaqRows([['Unusual question','Unusual answer']],{question:0,answer:1,order:-1,startRow:1});assert.equal(headerless.valid.length,1);
  assert.equal(validFaqMapping({question:0,answer:0,order:-1,startRow:1}),false);
  assert.equal(parseFaqRows([['Q','A','Sort Order'],['Test?','Answer',7]]).valid[0].order,7);
  assert.equal(parseFaqRows([['Question','Answer'],['Q','a'.repeat(801)]]).invalid.length,1);
  assert.equal(parseFaqRows([['Question','Answer','Order'],['Q','A',2.3]]).invalid.length,1);
  auth=false; await assert.rejects(importFaqBatch(p.valid.slice(0,1)),/Unauthorized/); auth=true;
  assert((await importFaqBatch(p.valid)).error); assert((await importFaqBatch([{...p.valid[0],a:''}])).error); assert.equal(commits,0);
  let added=0,skipped=0;
  for(let i=0;i<p.valid.length;i+=FAQ_BATCH_SIZE){const r=await importFaqBatch(p.valid.slice(i,i+FAQ_BATCH_SIZE));assert(!r.error);added+=r.added;skipped+=r.skipped.length;}
  assert.equal(added,1250);assert.equal(skipped,2);assert.equal(seo.size,1250);assert.equal(regular.get('existing').a,'Original answer');assert(maxWrites<=100);
  failNext=true;const later=[{q:'After interruption?',a:'Answer',order:100,row:1}]; const oldSize=seo.size;
  const oldError=console.error;console.error=()=>{};try{assert((await importFaqBatch(later)).error);}finally{console.error=oldError;}
  assert.equal(seo.size,oldSize);assert.equal((await importFaqBatch(later)).added,1);assert.equal((await importFaqBatch(later)).added,0);
  assert.equal((await importFaqBatch(p.valid.slice(0,100))).added,0);
  console.log('PASS: 1,252 valid input rows across 13 batches, 1,250 new FAQs, duplicates skipped, optional order, flexible column mapping, invalid data, authentication, retry after failed batch.');
})().catch(e=>{console.error(e);process.exitCode=1});
