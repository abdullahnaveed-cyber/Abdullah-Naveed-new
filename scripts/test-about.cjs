const pageFixtures=require('./page-test-fixtures.cjs');
// Isolated source/data tests. Does not connect to Firebase or run Next.js.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
function load(file, deps = {}) {
  const input = fs.readFileSync(path.join(root, file), 'utf8');
  const result = ts.transpileModule(input, { fileName: file, reportDiagnostics: true, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, strict: true } });
  assert.equal(result.diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0, `${file}: syntax`);
  const exports = {};
  vm.runInNewContext(result.outputText, { exports, require: id => { if (Object.hasOwn(pageFixtures,id)) return pageFixtures[id]; if (!(id in deps)) throw new Error(`Unexpected import ${id}`); return deps[id]; }, URL, console });
  return exports;
}
const { photoSrc } = load('lib/photo.ts');
const photo = '/media/storyImage?v=1730000000000';
assert.equal(photoSrc(photo), photo);
assert.equal(photoSrc('/media/heroImage?v=123'), '/media/heroImage?v=123');
assert.equal(photoSrc('data:image/png;base64,YQ=='), 'data:image/png;base64,YQ==');
assert.equal(photoSrc('https://example.com/photo.jpg'), 'https://example.com/photo.jpg');
for (const value of ['', undefined, 'javascript:alert(1)', '//example.com/foo', '/media/../private?v=1', '/media/unknown?v=1', '/media/storyImage?v=abc', 'data:text/html;base64,YQ==']) assert.equal(photoSrc(value), null);
const jsx = (type, props) => ({type, props: props || {}});
const pass = p => jsx('div', p);
const icon = () => jsx('span', {children: '↗', 'aria-hidden': 'true'});
const css = new Proxy({}, {get: (_, name) => name === '__esModule' ? false : String(name)});
const settings = {heroName:'Abdullah Naveed', aboutLead:'Brand strategy and AI marketing consultant.', aboutRest:'Helping businesses and students grow.', storyText:'My story begins here.\nPractical industry experience and education.', storyImage:photo, heroImage:'/media/heroImage?v=1', stat1Value:'2,000+',stat1Label:'Students trained',stat2Value:'8',stat2Label:'Years of experience',stat3Value:'',stat3Label:'',stat4Value:'',stat4Label:'',workTitle:'Work with me',workIntro:'Tell me about your project.'};
const role = {role:'Trainer',org:'Institute',start:'2022',end:'',note:'Industry-focused teaching.',details:['Practical training','Curriculum development']};
const profile = {title:'Digital Media Strategist',statement:'Professional statement.',expertise:[{title:'Brand strategy',text:'Positioning and research.'}],education:[{degree:'Bachelor of Commerce',institution:'University',years:'2026',note:'Result awaited'}],certifications:[{title:'Introduction to AI',issuer:'Google',year:'2025',details:[],image:'',issuerLogo:'',issueDate:'',credentialId:'',link:''}],achievements:[{title:'Guest trainer appreciation',year:'2025',text:'Guest workshop'}],skills:[{title:'Digital Marketing',items:['SEO','Google Ads','Analytics','A long technical skill name '.repeat(4)]}]};
const react = {'react/jsx-runtime':{jsx,jsxs:jsx,Fragment:'fragment'}, react:{useState:v=>[v,()=>{}]}};
const portrait = load('components/about/StoryPortrait.tsx',{...react,'@/components/icons/FilledIcons':{UserRound:icon},'@/app/about/about.module.css':css});
const deps = {...react,'next/link':p=>jsx('a',p),'next/navigation':{notFound:()=>{throw Error('not found')}},'@/components/icons/FilledIcons':new Proxy({}, {get:()=>icon}),'@/lib/seo':{buildMetadata:x=>x},'@/lib/jsonld':{breadcrumb:x=>x,siteGraphFromSettings:x=>x,profilePageLd:x=>x},'@/components/JsonLd':{JsonLd:()=>null},'@/components/EditableSection':{EditableSection:pass},'@/components/layout/PageParts':{CtaBand:({title,text,cta})=>jsx('section',{className:'mx-auto max-w-7xl px-5 md:px-8 py-12',children:jsx('div',{className:'rounded-panel bg-navy p-8 text-white',children:[jsx('h2',{children:title}),jsx('p',{children:text}),jsx('a',{href:cta.href,children:cta.label})]})})},'@/components/ui/button':{Button:({children,href})=>jsx('a',{href,className:'inline-flex items-center gap-2 rounded-full px-5 py-2.5 bg-brand text-ink',children})},'@/lib/settings':{getSettings:async()=>settings},'@/lib/pages':{getPage:async()=>({visible:true})},'@/lib/roles':{getRoles:async()=>({current:[role],past:[{...role,role:'Creative Lead',start:'2019',end:'2021'}]})},'@/lib/profile-data':{getProfile:async()=>profile},'@/components/credentials/CertificationCard':{CertificationCard:({item})=>jsx('li',{className:'rounded-panel bg-card p-5',children:[jsx('h3',{children:item.title}),jsx('p',{children:item.issuer})]})},'@/components/icons/SmartIcon':{SmartIcon:icon},'@/components/about/StoryPortrait':portrait,'@/lib/photo':{photoSrc},'@/lib/cv-data':{getCvConfig:async()=>({publicEnabled:true})},'./about.module.css':css};
const { default: About } = load('app/about/page.tsx', deps);
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
function html(n) { if(n==null||typeof n==='boolean')return ''; if(Array.isArray(n))return n.map(html).join(''); if(typeof n!=='object')return esc(n); if(typeof n.type==='function')return html(n.type(n.props)); if(n.type==='fragment')return html(n.props.children); let attrs=''; for(let [k,v] of Object.entries(n.props)){if(k==='children'||k==='key'||k.startsWith('on')||v==null||v===false)continue;if(k==='className')k='class';attrs+=` ${k}="${esc(v)}"`;}return `<${n.type}${attrs}>${html(n.props.children)}</${n.type}>`; }
(async()=>{
  const output = html(await About());
  assert(output.includes(photo)); assert(output.includes('2,000+')); assert(!output.includes('Happy Clients')); assert(output.includes('Responsibilities &amp; impact')); assert(output.includes('href="#certifications"')); assert(output.includes('href="/cv"'));
  settings.storyImage=''; const fallback=html(await About()); assert(fallback.includes('/media/heroImage?v=1'));
  settings.heroImage=''; const noPhoto=html(await About()); assert(noPhoto.includes('storyNoImage')); assert(!noPhoto.includes('Portrait of'));
  settings.storyText=''; const empty=html(await About()); assert(!empty.includes('id="story"')); assert(!empty.includes('href="#story"'));
  console.log('PASS: media URLs, unsafe URL rejection, story image/fallback, statistics, CV link, conditional navigation and empty story.');
  if(process.argv[2])fs.writeFileSync(process.argv[2],output);
})().catch(err=>{console.error(err);process.exitCode=1;});
