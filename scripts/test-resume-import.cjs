const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>{const r=ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(r.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);m._compile(r.outputText,f)};
const {planImport,importCollections,resumeProfile}=require('../lib/resume-import.ts');
const s=Object.fromEntries(importCollections.map(c=>[c,[]]));
assert.deepEqual(planImport(s),[]);s.roles.push({id:'manual',data:{org:'Saved organization',role:'Saved role'}});const before=JSON.stringify(s);assert.deepEqual(planImport(s),[]);assert.equal(JSON.stringify(s),before);assert.deepEqual(resumeProfile,{title:'',statement:''});
console.log('PASS: bundled resume import retired; no records planned or modified.');
