// Run after npm install: node scripts/test-filled-icons.cjs
// --mock checks logic without installing the React/React Icons packages.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const mock = process.argv.includes('--mock');
const read = f => fs.readFileSync(path.join(root,f),'utf8');
const jsx = (type,props) => ({type,props});
const runtime = {jsx,jsxs:jsx,Fragment:Symbol('Fragment')};
function compile(file) {
  const result=ts.transpileModule(read(file),{fileName:file,reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}});
  assert.equal(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,file);
  return result.outputText;
}
function load(file,deps={}) {
  const m={exports:{}};
  new Function('module','exports','require',compile(file))(m,m.exports,n=>{
    if(n==='react/jsx-runtime')return runtime;
    if(Object.prototype.hasOwnProperty.call(deps,n))return deps[n];
    return require(n);
  });
  return m.exports;
}
const names=[...new Set(read('components/icons/FilledIcons.tsx').match(/\bFa[A-Z]\w+/g))];
const glyphs=mock?Object.fromEntries(names.map(n=>[n,()=>null])):require('react-icons/fa');
for(const n of names)assert.equal(typeof glyphs[n],'function',`Missing React Icons export: ${n}`);
const family=load('components/icons/FilledIcons.tsx',{'react-icons/fa':glyphs});
assert.equal(family.Star({fill:'none',size:16}).type,glyphs.FaRegStar);
assert.equal(family.Star({fill:'currentColor',size:16}).type,glyphs.FaStar);
assert.equal(family.ArrowUpRight({size:18}).props.style.transform,'rotate(45deg)');
assert.equal(family.WhatsApp,glyphs.FaWhatsapp);
const catalogue=load('lib/smart-icons.ts');
const {SmartIcon}=load('components/icons/SmartIcon.tsx',{'react':{useId:()=>':fixture:'},'@/components/icons/FilledIcons':family,'@/lib/smart-icons':catalogue});
for(const name of Object.keys(catalogue.iconNames)){
  const icon=SmartIcon({title:'Test',fields:{iconMode:'manual',iconName:name},size:22});
  assert.equal(typeof icon.props.children.type,'function',name);
  assert(Object.values(glyphs).includes(icon.props.children.type),name);
  assert.equal(icon.props.children.props.size,22);
}
const uploaded='data:image/png;base64,YWJj';
const custom=SmartIcon({title:'Brand Strategy',fields:{iconMode:'custom',iconUrl:uploaded}});
assert.equal(custom.props.children.props.src,uploaded);
const automatic=SmartIcon({title:'Brand Strategy',fields:{iconMode:'auto',iconUrl:uploaded}});
assert.equal(automatic.props.children.type,glyphs.FaBullseye);
let count=0;
function walk(folder){for(const entry of fs.readdirSync(path.join(root,folder),{withFileTypes:true})){const f=path.join(folder,entry.name);if(entry.isDirectory())walk(f);else if(/\.tsx?$/.test(f)&&!f.endsWith('.d.ts')){compile(f);count++;if(f.startsWith('app'+path.sep)||f.startsWith('components'+path.sep))assert(!/from\s+['"]lucide-react['"]/.test(read(f)),`Old icon import: ${f}`);}}}
for(const folder of ['app','components','lib','data'])walk(folder);
assert.match(read('app/contact/contact.module.css'),/\.socials a \{[^}]+color:var\(--brand\)/);
assert.match(read('app/globals.css'),/\.site-footer-social \{[^}]+color: var\(--social-accent/);
assert.match(read('components/layout/Footer.tsx'),/backgroundColor: "#CC991D", color: bg/);
console.log(`PASS: ${count} source files, ${names.length} icon ${mock?'mock bindings':'installed exports'}, all ${Object.keys(catalogue.iconNames).length} Smart Icon selections, star states, custom upload preservation and social theme rules.`);
if(mock)console.log('Mock mode: real React Icons exports, SVG rendering and production build are not verified.');
