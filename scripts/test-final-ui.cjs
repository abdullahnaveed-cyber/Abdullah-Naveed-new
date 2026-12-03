const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), ts=require('typescript');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const css=read('app/globals.css')+'\n'+read('app/ui-experience.css');
assert.match(css,/animation: footer-marquee-ltr 11s linear infinite/);
assert.match(css,/translateX\(-25%\)/);
assert.match(css,/\.footer-marquee-item \{ min-width: 33\.34vw/);
assert.match(css,/\.footer-marquee\[data-paused="true"\] \{ animation-play-state: paused/);
assert.match(css,/prefers-reduced-motion: reduce[\s\S]*\.footer-marquee-static \{ display: block/);
let state=false,label='Custom footer text';
const jsx=(type,props)=>({type,props});
const mod={exports:{}};
const src=ts.transpileModule(read('components/layout/FooterMarquee.tsx'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
new Function('require','module','exports',src)(id=>{if(id==='react')return{useState:()=>[state,fn=>state=fn(state)]};if(id==='react/jsx-runtime')return{jsx,jsxs:jsx};if(id==='@/components/edit/SiteText')return{useSiteCopy:()=>({copy_global_footer_contact_me:label})};throw Error(id)},mod,mod.exports);
const render=()=>mod.exports.FooterMarquee({accent:'#cc991d'});
function find(node,p){if(!node||typeof node!=='object')return; if(Array.isArray(node)){for(const n of node){const result=find(n,p);if(result)return result;}return;} if(p(node))return node;return find(node.props?.children,p);}
const track=tree=>find(tree,n=>n.props&&'data-paused' in n.props);
const control=tree=>find(tree,n=>n.type==='button');
let tree=render();assert.equal(track(tree).props.children.length,4);assert.equal(track(tree).props['data-paused'],false);assert.equal(control(tree).props['aria-label'],'Pause footer animation');
control(tree).props.onClick();tree=render();assert.equal(track(tree).props['data-paused'],true);assert.equal(control(tree).props['aria-label'],'Resume footer animation');control(tree).props.onClick();assert.equal(track(render()).props['data-paused'],false);
assert.match(JSON.stringify(tree),/Custom footer text/);label=' ';assert.equal(render(),null);
assert.match(read('components/layout/Footer.tsx'),/<FooterMarquee accent=\{accent\}/);
for(const f of ['components/forms/ContactForm.tsx','components/forms/LeadForm.tsx']){const s=read(f);assert.match(s,/if \(submitting.current\) return/);assert.match(s,/finally \{ submitting.current = false; \}/);assert.match(s,/aria-busy=\{status === "sending"\}/);}
assert.match(read('app/layout.tsx'),/<main id="main" tabIndex=\{-1\}/);
assert.match(read('components/admin/Editor.tsx'),/<section aria-label="Website preview"/);
assert.match(read('components/sections/HeroRoles.tsx'),/duration: reduce \? 0 : 0\.6/);
console.log('PASS: 22s → 11s marquee, 4-copy loop, editable text, empty handling, pause/resume handlers, reduced motion, form duplicate guard and layout accessibility contracts.');
