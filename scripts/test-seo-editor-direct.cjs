const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
const file=path.join(__dirname,'../components/admin/SearchListing.tsx');const result=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(result.diagnostics.length,0);
let slots=[],cursor=0,runEffects=true,effects=[];const inputs={};class Input{constructor(value,checked=false){this.value=value;this.checked=checked;}focus(){}}class Textarea extends Input{};global.HTMLInputElement=Input;global.HTMLTextAreaElement=Textarea;
const listeners={};const form={elements:{namedItem:n=>inputs[n]||null},addEventListener:(n,f)=>listeners[n]=f,removeEventListener(){}};
const react={useId:()=>':test:',useState(init){const i=cursor++;if(!(i in slots))slots[i]=init;return [slots[i],v=>slots[i]=typeof v==='function'?v(slots[i]):v]},useRef(init){const i=cursor++;if(!(i in slots))slots[i]={current:init};return slots[i]},useEffect(fn){if(runEffects)effects.push(fn)}};
const jsx=(type,props)=>({type,props}),mod={exports:{}};
const req=n=>n==='react'?react:n==='react/jsx-runtime'?{jsx,jsxs:jsx}:n==='./ui'?{Card:'card',CardHeader:'header',input:'input'}:{SEO_TITLE_MAX:300,SEO_DESCRIPTION_MAX:300,TAG_INPUT_MAX:2000,parseTags:()=>[],recordSeoPath:()=>'/services/test'};
new Function('require','module','exports',result.outputText)(req,mod,mod.exports);
const props={siteName:'Abdullah Naveed',siteUrl:'https://example.test',recordKey:'services',id:'abc',fallbackTitle:'AI-Powered Ad Creatives',fallbackDescription:'Service description'};
Object.assign(inputs,{title:new Input(props.fallbackTitle),text:new Textarea(props.fallbackDescription),slug:new Input(''),publishDetail:new Input('',false),noindex:new Input('',false)});
function nodes(t){if(!t||typeof t!=='object')return [];if(Array.isArray(t))return t.flatMap(nodes);return [t,...nodes(t.props?.children)]}
function field(t,name){const matches=nodes(t).filter(x=>x.props?.name===name);assert.equal(matches.length,1);assert.notEqual(matches[0].props.type,'hidden');return matches[0].props;}
function allText(t){if(t==null||typeof t==='boolean')return '';if(typeof t==='string'||typeof t==='number')return String(t);if(Array.isArray(t))return t.map(allText).join(' ');return allText(t.props?.children)}
const titleEl=new Input(''),descEl=new Textarea('');
function render(p=props){cursor=0;const t=mod.exports.SearchListing(p);const wrapper=nodes(t).find(n=>n.type==='div'&&n.props.ref);wrapper.props.ref.current={closest:()=>form,dispatchEvent:()=>listeners.input?.()};field(t,'seoTitle').ref.current=titleEl;field(t,'seoDescription').ref.current=descEl;if(runEffects){runEffects=false;effects.forEach(f=>f());return render(p)}return t;}
let t=render();assert.equal(field(t,'seoTitle').value,props.fallbackTitle);assert.match(allText(t),/Standalone service page is not published/);
// Native form input fires as well as React change. Neither may reset typed text.
for(const value of ['','C','Custom title','Custom title revised']){listeners.input({target:titleEl});field(t,'seoTitle').onChange({currentTarget:{value}});t=render();assert.equal(field(t,'seoTitle').value,value);}
assert.match(allText(t),/Custom title revised \| Abdullah Naveed/);inputs.title.value='Renamed service';listeners.input({target:inputs.title});t=render();assert.equal(field(t,'seoTitle').value,'Custom title revised');
field(t,'seoTitle').onChange({currentTarget:{value:''}});t=render();assert.equal(field(t,'seoTitle').value,'');assert.match(allText(t),/Renamed service \| Abdullah Naveed/);assert.equal(field(t,'seoTitle').onBlur,undefined);
const reset=nodes(t).find(n=>n.type==='button'&&n.props.children==='Use default');reset.props.onClick();t=render();assert.equal(field(t,'seoTitle').value,'Renamed service');
field(t,'seoDescription').onChange({currentTarget:{value:'Manual description'}});t=render();assert.equal(field(t,'seoDescription').value,'Manual description');inputs.text.value='New summary';inputs.publishDetail.checked=true;inputs.noindex.checked=true;listeners.change({target:inputs.text});t=render();assert.equal(field(t,'seoDescription').value,'Manual description');assert.match(allText(t),/Standalone page is set to noindex/);
slots=[];runEffects=true;effects=[];t=render({...props,initialTitle:'Previously saved title',initialDescription:'Previously saved description'});assert.equal(field(t,'seoTitle').value,'Previously saved title');assert.equal(field(t,'seoDescription').value,'Previously saved description');
console.log('PASS: one named visible field, manual typing, clear, preview, reset, source change, saved overrides and noindex (mocked React/DOM).');
