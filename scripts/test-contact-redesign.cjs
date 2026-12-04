const pageFixtures=require('./page-test-fixtures.cjs');
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const ts=require('typescript'), postcss=require('postcss');
const files=['app/contact/page.tsx','lib/contact-map.ts','lib/settings.ts','lib/settings-check.ts','app/admin/(protected)/settings/page.tsx'];
const css=fs.readFileSync('app/contact/contact.module.css','utf8');postcss.parse(css);
const classes=new Set([...css.matchAll(/\.([a-zA-Z][\w-]*)/g)].map(x=>x[1]));
function resolve(f,n){const p=n.startsWith('@/')?n.slice(2):path.join(path.dirname(f),n);return [p,p+'.ts',p+'.tsx',p+'.css',path.join(p,'index.ts')].find(x=>fs.existsSync(x)&&fs.statSync(x).isFile());}
for(const f of files){const src=fs.readFileSync(f,'utf8');const r=ts.transpileModule(src,{fileName:f,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(r.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,f);for(const [,name] of src.matchAll(/\bstyles\.(\w+)/g))assert(classes.has(name),`${f}: ${name}`);for(const [,n] of src.matchAll(/from\s+"([@.]\/[^";]+|\.\.\/[^";]+)"/g))assert(resolve(f,n),`${f}: ${n}`);}
const jsx=(type,props)=>({type,props:props||{}}),fragment=Symbol('fragment');
const icon=()=>jsx('svg',{width:20,height:20,'aria-hidden':true});
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(v){if(v==null||typeof v==='boolean')return '';if(Array.isArray(v))return v.map(render).join('');if(typeof v!=='object')return esc(v);const {type,props:p}=v;if(type===fragment)return render(p.children);if(typeof type==='function')return render(type(p));const attrs=Object.entries(p).filter(([k,x])=>!['children','key','ref'].includes(k)&&!k.startsWith('on')&&x!=null&&x!==false).map(([k,x])=>` ${k==='className'?'class':k==='defaultValue'?'value':k==='htmlFor'?'for':k}="${esc(x)}"`).join('');return `<${type}${attrs}>${['img','input','br'].includes(type)?'':render(p.children)+`</${type}>`}`;}
const embed='https://www.google.com/maps/embed?pb=fixture';
let record={contactMapAddress:'',contactMapEmbed:'',email:'',phone:'',whatsapp:'',instagram:'',linkedin:'',facebook:'',youtube:''},visible=true;
const cache={};
function load(f){f=path.normalize(f);if(cache[f])return cache[f];const m={exports:{}};const code=ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true},fileName:f}).outputText;
const req=n=>{if(Object.hasOwn(pageFixtures,n))return pageFixtures[n];if(n.startsWith('node:'))return require(n);if(n==='react/jsx-runtime')return {jsx,jsxs:jsx,Fragment:fragment};if(n==='react')return {cache:f=>f,useState:v=>[v,()=>{}],useRef:v=>({current:v})};if(n==='next/link')return {__esModule:true,default:p=>jsx('a',p)};if(n==='next/navigation')return {notFound(){throw Error('404')}};if(n==='@/components/icons/FilledIcons'||n==='react-icons/fa'||n==='react-icons/fa6')return new Proxy({},{get:()=>icon});if(n.endsWith('.css'))return {__esModule:true,default:new Proxy({},{get:(_,k)=>k})};if(n==='@/lib/pages')return {getPage:async()=>({visible})};if(n==='@/lib/seo')return {buildMetadata:({path})=>({alternates:{canonical:path}})};if(n==='@/lib/jsonld')return {breadcrumb:()=>({}),contactPageLd:()=>({})};if(n==='@/components/JsonLd')return {JsonLd:()=>null};if(n==='@/components/EditableSection')return {EditableSection:p=>p.children};if(n==='./firebase-admin'||n==='@/lib/firebase-admin')return {firebaseConfigured:true,adminDb:()=>({collection:()=>({doc:()=>({get:async()=>({data:()=>record})})})})};const p=resolve(f,n);if(p)return load(p);throw Error(n);};new Function('require','module','exports',code)(req,m,m.exports);return cache[f]=m.exports;}
(async()=>{
const map=load('lib/contact-map.ts'),settings=load('lib/settings.ts'),validate=load('lib/settings-check.ts'),page=load('app/contact/page.tsx');
for(const k of settings.SETTINGS_FIELDS){assert.equal(typeof (await settings.getSettings())[k],'string',k);assert.equal(typeof settings.SETTINGS_LABELS[k],'string',k);}
assert.equal(map.googleMapEmbed(embed),embed);
assert.equal(map.googleMapEmbed(`<iframe src="${embed}" width="600"></iframe>`),embed);
assert.equal(map.googleMapEmbed('https://www.google.com/maps/embed?pb=test&amp;hl=en'),'https://www.google.com/maps/embed?pb=test&hl=en');
assert(map.googleMapEmbed('https://maps.google.com/maps?q=Karachi&output=embed'));
for(const bad of ['javascript:alert(1)','https://google.com.evil.test/maps/embed?pb=a','https://www.google.com@evil.test/maps/embed?pb=a','http://www.google.com/maps/embed?pb=a','https://www.google.com/maps/place/a','https://maps.app.goo.gl/abc','https://www.google.com/maps/embed','<iframe src="https://evil.test"></iframe>','x'.repeat(6001)]){assert.equal(map.googleMapEmbed(bad),undefined,bad);assert(validate.checkSetting('contactMapEmbed',bad));}
assert.equal(validate.checkSetting('contactMapEmbed',embed),null);assert.equal(validate.checkSetting('contactMapEmbed',''),null);
assert.equal(map.mapDirections(''),undefined);const d=new URL(map.mapDirections('Office & Studio, Karachi'));assert.equal(d.searchParams.get('destination'),'Office & Studio, Karachi');assert.equal(d.searchParams.get('api'),'1');
for(const [key,value] of Object.entries({consulting:'Consulting',training:'Training',enroll:'Training',syllabus:'Training',hiring:'Hiring','start-a-project':'Start a Project','event-invitation':'Event Invitation',other:'Other',constructor:'Consulting',__proto__:'Consulting'}))assert.equal(map.contactTopic(key),value);
assert.equal(map.contactTopic(['training','hiring']),'Training');assert.equal(map.contactTopic(undefined),'Consulting');assert.equal(map.httpsLink('javascript:alert(1)'),undefined);
delete process.env.NEXT_PUBLIC_CAL_URL;delete process.env.NEXT_PUBLIC_MAP_EMBED_URL;
const get=async(topic)=>render(await page.default({searchParams:Promise.resolve({topic})}));
const empty=await get();assert(!empty.includes('Office location on Google Maps'));assert(empty.includes('Prefer to talk?'));assert(empty.includes('Use the contact form below'));assert(!empty.includes('mailto:'));
record={...record,email:'example@example.test',phone:'+92 300 0000000',whatsapp:'https://wa.me/923000000000',linkedin:'https://www.linkedin.com/company/example',contactMapAddress:'Public office, Karachi, Pakistan',contactMapEmbed:`<iframe src="${embed}" onload="alert(1)"></iframe>`};
process.env.NEXT_PUBLIC_CAL_URL='https://cal.com/example/consultation';
const full=await get('event-invitation');assert(full.includes('Office location on Google Maps'));assert(full.includes('Get directions'));assert(full.includes('mailto:example@example.test'));assert(full.includes('tel:+923000000000'));assert(full.includes('Book a free consultation'));assert(full.includes('value="Event Invitation"'));assert(!full.includes('onload="alert(1)"'));
record.contactMapEmbed='';process.env.NEXT_PUBLIC_MAP_EMBED_URL=embed;assert((await get()).includes('Office location on Google Maps'));
record.contactMapEmbed='https://evil.test/maps/embed?pb=x';delete process.env.NEXT_PUBLIC_MAP_EMBED_URL;assert(!(await get()).includes('Office location on Google Maps'));assert((await get()).includes('Get directions'));
visible=false;await assert.rejects(()=>get(),/404/);
if(process.env.CONTACT_FIXTURE_DIR){for(const [name,body] of [['full',full],['empty',empty]])fs.writeFileSync(path.join(process.env.CONTACT_FIXTURE_DIR,`contact-${name}.html`),`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="contact-tailwind.css"><style>${css}</style>${body.replace(/<iframe([^>]*?)src="[^"]*"/g,'<iframe$1src="about:blank"')}`);}
console.log('PASS: source syntax, CSS, local imports, settings defaults, URL allowlist, iframe extraction, enquiry topics, contact channels, calendar/map fallback, hidden page, directions and empty states (mock database).');
})().catch(e=>{console.error(e);process.exit(1)});
