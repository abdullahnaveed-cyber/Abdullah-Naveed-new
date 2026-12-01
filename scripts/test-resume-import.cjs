const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>{const r=ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(r.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);m._compile(r.outputText,f)};
const {planImport,importCollections,isOldMilestone}=require('../lib/resume-import.ts');
const {collections}=require('../lib/admin-collections.ts');
const empty=()=>Object.fromEntries(importCollections.map(c=>[c,[]]));
const s=empty(), p=planImport(s), resume=p.filter(x=>x.source==='Resume');
assert.equal(resume.length,48);assert.equal(p.length,51);
assert.equal(resume.filter(x=>x.collection==='certifications').length,14);
assert.equal(resume.filter(x=>x.collection==='roles').length,10);
for(const r of p){assert.equal(r.status,'add');for(const f of collections[r.collection].fields){const v=r.data[f.name];if(f.required)assert.ok(v,`${r.label}: ${f.name}`);if(f.max&&typeof v==='string')assert.ok(v.length<=f.max,`${r.label}: ${f.name}`)}s[r.collection].push({id:r.id,data:r.data});}
assert.ok(resume.find(r=>r.data.org==='Asan Wellness').data.details.includes('Visual Leadership'));
assert.ok(resume.find(r=>r.data.org==='Kayser Pakistan').data.details.includes('Visual Strategy'));
assert.ok(resume.find(r=>String(r.data.org).startsWith('Viper')).data.details.includes('Visual Identity'));
assert.ok(resume.find(r=>r.data.org==='Arch Vision Plus').data.details.includes('Technical Drafting'));
assert.equal(planImport(s).filter(r=>r.status==='add').length,0);
const d=empty();d.roles.push({id:'existing',data:{org:'TNS Trainings Karachi',role:'E-Commerce & Performance Marketing Trainer',order:7,details:'KEEP'}});d.certifications.push({id:'group',data:{title:'Google',details:'Introduction to AI\nFoundations of UX Design'}});d.achievements.push({id:'stats',data:{title:'2,000+ students trained'}});d.achievements.push({id:'project',data:{title:'Creativity Night'}});
const before=JSON.stringify(d), q=planImport(d);assert.equal(q.find(r=>r.data.org==='KIPS CSS / TNS | Karachi').status,'skip');assert.equal(q.find(r=>r.data.title==='Introduction to AI').status,'skip');assert.equal(q.find(r=>r.data.title==='Foundations of UX Design').status,'skip');assert.equal(q.find(r=>r.data.title==='Foundations of Digital Marketing and E-Commerce').status,'add');assert.equal(q.find(isOldMilestone).status,'skip');assert.equal(q.find(r=>r.data.title==='Creativity Night').status,'skip');assert.equal(JSON.stringify(d),before);assert.ok(q.filter(r=>r.status==='add'&&r.collection==='roles').every(r=>r.data.order>7));
console.log('Passed: source counts, field limits, corrected role mapping, fallback preservation, repeat import, duplicate/grouped certificates, cross-collection duplicate, existing data unchanged, order.');
for(const f of ['lib/resume-import-source.ts','lib/resume-import.ts','app/admin/(protected)/cv/import/actions.ts','app/admin/(protected)/cv/import/page.tsx','app/admin/(protected)/cv/page.tsx']){const x=ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,compilerOptions:{jsx:ts.JsxEmit.Preserve,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},reportDiagnostics:true});assert.equal(x.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,f)}
console.log('Five changed TS/TSX source files transpile with no syntax diagnostics.');
