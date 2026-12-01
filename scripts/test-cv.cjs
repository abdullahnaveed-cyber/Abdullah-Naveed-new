// Runs with the existing TypeScript dev dependency, and optionally the actual PDF renderer.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {EventEmitter} = require('node:events');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
let overrides = {};
const modules = new Map();
function load(name){
  if(name in overrides) return overrides[name];
  if(!name.startsWith('@/')) return require(name);
  if(modules.has(name)) return modules.get(name).exports;
  const file = path.join(root,name.slice(2)+'.ts');
  const code = ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
  const mod = {exports:{}}; modules.set(name,mod);
  vm.runInThisContext(`(function(require,module,exports){${code}\n})`,{filename:file})(load,mod,mod.exports);
  return mod.exports;
}
const {parseCvConfig}=load('@/lib/cv-config');
assert.equal(parseCvConfig().showAddress,false);
assert.equal(parseCvConfig({publicEnabled:false,section_skills:false}).publicEnabled,false);
assert.equal(parseCvConfig({section_skills:false}).sections.skills,false);
const rows={roles:[{org:'Public employer',role:'Trainer',start:'2025',order:1},{org:'Excluded',excludeFromCv:true}],education:[{degree:'Commerce',institution:'University'}],certifications:[{title:'Visible'},{title:'Private',hidden:true},{title:'CV excluded',excludeFromCv:true}],expertise:[{title:'Strategy'}],achievements:[{title:'Award'}],work:[{title:'Website',summary:'Project'}],skills:[{title:'Web',items:'HTML\nCSS'}],activities:[{title:'Published and selected',published:true,includeInCv:true},{title:'Draft',published:false,includeInCv:true},{title:'Unselected',published:true}]};
const docs={profile:{title:'Trainer',statement:'A statement',address:'Private address'},settings:{},cvSettings:{}};
overrides['@/lib/firebase-admin']={adminDb:()=>({collection:(n)=>({doc:()=>({get:async()=>({data:()=>docs[n]})}),get:async()=>({docs:(rows[n]||[]).map(d=>({data:()=>d}))})})})};
overrides['@/lib/settings']={getSettings:async()=>({heroName:'Example Person',heroRoles:'Trainer',phone:'123',email:'test@example.com',linkedin:'https://linkedin.com/in/example'})};
// Mock measures lines approximately; asserts pagination bounds and that all text is emitted.
class MockDoc extends EventEmitter{
 constructor(){super();this.pages=0;this.size=10;this.writes=[];MockDoc.last=this;}
 registerFont(){return this;} addPage(){this.pages++;return this;}
 font(){return this;} fontSize(n){this.size=n;return this;} currentLineHeight(){return this.size*1.45;} widthOfString(s){return Array.from(s).length*this.size*.56;}
 text(s,x,y){assert(y>=0&&y+this.currentLineHeight()<=842,`Text outside page: ${s} (${y})`);assert(x>=0&&x+this.widthOfString(s)<=595.4,`Text outside width: ${s}`);this.writes.push(s);return this;}
 rect(){return this;} fill(){return this;} save(){return this;} restore(){return this;} strokeColor(){return this;} lineWidth(){return this;} moveTo(){return this;} lineTo(){return this;} stroke(){return this;} fillColor(){return this;} clip(){return this;} image(){return this;}
 end(){this.emit('data',Buffer.from('%PDF-MOCK'));this.emit('end');}
}
async function main(){
 const {getCvConfig,getCvData}=load('@/lib/cv-data');
 const c=await getCvConfig(), data=await getCvData(c);
 assert(!data.contact.includes('Private address'));assert.equal(data.sections.experience.length,1);assert.equal(data.sections.certifications.length,1);assert.equal(data.sections.activities.length,1);assert.equal(data.sections.projects.length,1);
 assert.equal((await getCvData(parseCvConfig({section_experience:false}))).sections.experience.length,0);
 assert((await getCvData(parseCvConfig({showAddress:true}))).contact.includes('Private address'));
 const stress={...data,statement:'A long professional summary. '.repeat(180),sections:{...data.sections,experience:Array.from({length:48},(_,i)=>({title:`Experience ${i}`,date:'2020 – Present',meta:'Employer',details:['A long role description '.repeat(90),`FINALMARK${i}`]})),certifications:Array.from({length:28},(_,i)=>({title:`Certificate ${i}`,details:['Content '.repeat(150)]}))}};
 if(process.argv.includes('--real')){
   const {renderCvPdf}=load('@/lib/cv-pdf');
   const bytes=await renderCvPdf(data);assert.equal(bytes.subarray(0,5).toString(),'%PDF-');assert(bytes.length>1000);
   fs.writeFileSync(path.join(root,'cv-smoke-test.pdf'),bytes);
   console.log('Actual PDF smoke test passed; open cv-smoke-test.pdf to inspect layout.');
 }else{
   overrides.pdfkit=MockDoc;
   const {renderCvPdf}=load('@/lib/cv-pdf');
   await renderCvPdf(data);assert(MockDoc.last.pages>=1);
   await renderCvPdf(stress);assert(MockDoc.last.pages>3&&MockDoc.last.pages<180);
   for(let i=0;i<48;i++)assert(MockDoc.last.writes.includes(`FINALMARK${i}`));
   console.log(`Config, privacy, filtering, and mock pagination tests passed (${MockDoc.last.pages} stress-test pages).`);
 }
}
main().catch(err=>{console.error(err);process.exitCode=1});
