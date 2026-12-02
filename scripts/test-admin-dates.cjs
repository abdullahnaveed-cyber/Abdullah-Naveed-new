const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname,'..');
const modules = new Map();
const writes = [];
function load(file) {
  let abs = path.resolve(root,file); if (!fs.existsSync(abs)) abs += '.ts';
  if (modules.has(abs)) return modules.get(abs).exports;
  const m={exports:{}}; modules.set(abs,m);
  const out=ts.transpileModule(fs.readFileSync(abs,'utf8'),{reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}});
  assert(!out.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error),abs);
  new Function('require','module','exports',out.outputText)(id=>{
    if(id==='next/cache')return {revalidatePath(){}};
    if(id==='next/navigation')return {redirect(url){throw Object.assign(Error('redirect'),{url})}};
    if(id==='firebase-admin/firestore')return {FieldValue:{serverTimestamp:()=>1}};
    if(id.endsWith('/admin-auth'))return {requireAdmin:async()=>{}};
    if(id.endsWith('/firebase-admin'))return {adminDb:()=>({collection:key=>({doc:id=>({get:async()=>({exists:false,data:()=>undefined}),create:async data=>writes.push({key,id,data})}),add:async data=>{writes.push({key,data});return {id:'new'}}})})};
    if(id.endsWith('/activities'))return {publicHttps:()=>true};
    if(id.endsWith('/home-content'))return {safeLink:()=>true};
    if(id.startsWith('@/'))return load(id.slice(2));
    if(id.startsWith('.'))return load(path.relative(root,path.resolve(path.dirname(abs),id)));
    return require(id);
  },m,m.exports);return m.exports;
}
const {isCalendarDate,dateDraft,formatDateDraft}=load('lib/admin-dates.ts');
const {collections}=load('lib/admin-collections.ts');
const {saveItem}=load('app/admin/(protected)/content/actions.ts');
for(const v of ['2024-02-29','2026-12-02','0001-01-01','9999-12-31']) assert(isCalendarDate(v),v);
for(const v of ['2025-02-29','2026-02-30','2026-13-01','2026-04-31','0000-01-01','2026-1-01','Dec 2026','']) assert(!isCalendarDate(v),v);
for(const [v,expected] of [['2026','2026'],['Jan 2023','January 2023'],['September 2025','September 2025'],['2024-02-29','29 February 2024'],['5 January 2027','5 January 2027'],['2020 – 2021','2020 – 2021'],['2021 – Present','2021 – Present']])assert.equal(formatDateDraft(dateDraft(v,'year',true)),expected,v);
assert.equal(formatDateDraft(dateDraft('2026 – 2022','range',true)),null);
assert.equal(formatDateDraft(dateDraft('Unspecified','year',true)),null);
assert.equal(formatDateDraft(dateDraft('31 February 2026','day',false)),null);
const fields=Object.entries(collections).flatMap(([key,cfg])=>cfg.fields.filter(f=>f.type==='date'||f.datePicker).map(f=>`${key}.${f.name}`));
assert.deepEqual(fields.sort(),['achievements.year','activities.date','batches.start','certifications.issueDate','certifications.year','education.years','posts.date','roles.end','roles.start'].sort());
assert.equal(collections.roles.fields.find(f=>f.name==='end').presentAsEmpty,true);
function makeForm(key, overrides={}) {const fd=new FormData();fd.set('collection',key);for(const f of collections[key].fields)if(f.required)fd.set(f.name,f.type==='date'?'2026-12-02':f.type==='select'?f.options[0]:f.name==='slug'?'example':f.name==='group'?'current':'Example');for(const [k,v] of Object.entries(overrides))fd.set(k,v);return fd;}
async function success(fd){try{const r=await saveItem(fd);assert.fail(JSON.stringify(r));}catch(e){assert(e.url,e.message);}}
(async()=>{
  for(const key of ['posts','activities','certifications']){const name=key==='certifications'?'issueDate':'date';const r=await saveItem(makeForm(key,{[name]:'2025-02-29'}));assert.match(r.error,/valid date/);}
  assert.equal(writes.length,0);
  await success(makeForm('posts',{date:'2024-02-29'}));assert.equal(writes.at(-1).data.date,'2024-02-29');
  await success(makeForm('roles',{start:'2026',end:''}));assert.equal(writes.at(-1).data.start,'2026');assert.equal(writes.at(-1).data.end,'');
  await success(makeForm('education',{years:'2020 – Present'}));assert.equal(writes.at(-1).data.years,'2020 – Present');
  await success(makeForm('certifications',{year:'2020 – 2021',issueDate:''}));assert.equal(writes.at(-1).data.year,'2020 – 2021');assert.equal(writes.at(-1).data.issueDate,'');
  await success(makeForm('batches',{start:'5 January 2027'}));assert.equal(writes.at(-1).data.start,'5 January 2027');
  for(const file of ['components/admin/DateInput.tsx','components/admin/ItemForm.tsx']) {const out=ts.transpileModule(fs.readFileSync(path.join(root,file),'utf8'),{reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});assert(!out.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error),file);}
  console.log('PASS: 9 fields, real calendar dates, leap years, date formats and ranges, legacy text preservation, optional Present, mocked server validation and writes, TSX syntax.');
})().catch(e=>{console.error(e);process.exitCode=1;});
