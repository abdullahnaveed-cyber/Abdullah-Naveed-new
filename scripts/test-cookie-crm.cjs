const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const modules = new Map();
let authorized = true, writes = 0, fail = false;
const rows = new Map(Array.from({length:130},(_,i)=>[`lead-${String(i).padStart(3,'0')}`,{createdAt:Math.floor(i/3),status:i%2?'new':'contacted',intent:i%3?'enrollment':'enquiry',name:'Test fixture'}]));
function doc(id) { return {id, exists:rows.has(id), data:()=>rows.get(id), get:k=>rows.get(id)?.[k]}; }
const compare = (a,b) => b.get('createdAt')-a.get('createdAt') || b.id.localeCompare(a.id);
function query(filters=[],cursor=null,direction='',size=Infinity,last=false){return {
 orderBy:()=>query(filters,cursor,direction,size,last),
 where:(key,op,val)=>{assert.equal(op,'==');return query([...filters,[key,val]],cursor,direction,size,last)},
 startAfter:c=>query(filters,c,'after',size,last), endBefore:c=>query(filters,c,'before',size,last),
 limit:n=>query(filters,cursor,direction,n,false),limitToLast:n=>query(filters,cursor,direction,n,true),
 get:async()=>{let docs=[...rows.keys()].map(doc).filter(d=>filters.every(([k,v])=>d.get(k)===v)).sort(compare);if(cursor)docs=docs.filter(d=>direction==='after'?compare(d,cursor)>0:compare(d,cursor)<0);return {docs:last?docs.slice(-size):docs.slice(0,size)};},
 doc:id=>({id,get:async()=>doc(id),delete:async()=>{rows.delete(id);writes++}})
};}
const db={collection:c=>{assert.equal(c,'leads');return query()},runTransaction:async fn=>{if(fail)throw Error('db unavailable');return fn({get:async ref=>doc(ref.id),update:(ref,patch)=>{rows.set(ref.id,{...rows.get(ref.id),...patch});writes++}})}};
const redirect=url=>{throw Object.assign(Error('redirect'),{url})};
// Lightweight hook harness for the actual cookie component (not a DOM or browser test).
let effects=[],states=[],refs=[],s=0,r=0,listeners=new Map(),stored=null,events=[],opened=0,closed=0,reloaded=0,focused=0;
class Element {focus(){focused++}}
global.HTMLElement=Element;
global.document={activeElement:new Element()};
global.localStorage={getItem:()=>stored,setItem:(_k,v)=>{stored=v}};
global.window={addEventListener:(k,v)=>listeners.set(k,v),removeEventListener:k=>listeners.delete(k),dispatchEvent:e=>{events.push(e.type);listeners.get(e.type)?.(e)},location:{reload:()=>reloaded++}};
const fakeDialog={open:false,showModal(){this.open=true;opened++},close(){this.open=false;closed++}};
const jsx=(type,props)=>({type,props});
const react={useRef:init=>{let i=r++;return refs[i]??(refs[i]={current:init})},useState:init=>{let i=s++;if(!(i in states))states[i]=init;return [states[i],v=>{states[i]=typeof v==='function'?v(states[i]):v}]},useEffect:fn=>effects.push(fn)};
function load(file){let abs=path.resolve(root,file);if(!/\.tsx?$/.test(abs))abs+='.ts';if(modules.has(abs))return modules.get(abs).exports;const mod={exports:{}};modules.set(abs,mod);const out=ts.transpileModule(fs.readFileSync(abs,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
new Function('require','module','exports',out)(id=>{if(id==='react')return react;if(id==='react/jsx-runtime')return {jsx,jsxs:jsx,Fragment:'fragment'};if(id==='firebase-admin/firestore')return {FieldValue:{serverTimestamp:()=>123}};if(id==='next/cache')return {revalidatePath(){}};if(id==='next/navigation')return {redirect};if(id.endsWith('admin-auth'))return {requireAdmin:async()=>{if(!authorized)throw Error('unauthorized')}};if(id.endsWith('firebase-admin'))return {adminDb:()=>db};if(id.startsWith('@/'))return load(id.slice(2));if(id.startsWith('.'))return load(path.relative(root,path.resolve(path.dirname(abs),id)));return require(id)},mod,mod.exports);return mod.exports;}
function all(node){if(!node||typeof node!=='object')return [];if(Array.isArray(node))return node.flatMap(all);return [node,...all(node.props?.children)]}
(async()=>{
 const cookie=load('components/layout/CookieNotice.tsx');
 function render(){s=r=0;effects=[];const tree=cookie.CookieNotice({trackingOn:true});tree.props.ref.current=fakeDialog;return tree;}
 let tree=render();effects.forEach(fn=>fn());assert.equal(opened,0);assert.equal(stored,null);
 const button=cookie.CookiePreferencesButton();button.props.onClick();assert.equal(opened,1);tree=render();assert.equal(states[0].analytics,false);
 const findButton=text=>all(tree).find(n=>n.type==='button'&&n.props.children===text);
 findButton('Reject optional').props.onClick();assert.deepEqual(JSON.parse(stored),{analytics:false,marketing:false});assert.equal(closed,1);assert(events.includes('consent-change'));
 tree.props.onClose();assert.equal(focused,1);button.props.onClick();tree=render();findButton('Accept all').props.onClick();assert.deepEqual(JSON.parse(stored),{analytics:true,marketing:true});assert.equal(reloaded,1);
 button.props.onClick();tree=render();findButton('Reject optional').props.onClick();assert.equal(reloaded,2);assert.deepEqual(JSON.parse(stored),{analytics:false,marketing:false});
 stored=null;button.props.onClick();tree=render();all(tree).find(n=>n.props?.['aria-label']==='Close cookie preferences').props.onClick();assert.equal(stored,null);
 button.props.onClick();tree=render();const original=localStorage.setItem;localStorage.setItem=()=>{throw Error('blocked')};findButton('Accept all').props.onClick();assert.equal(fakeDialog.open,true);assert.match(states[1],/could not save/);assert.equal(stored,null);localStorage.setItem=original;
 const tracking=fs.readFileSync(path.join(root,'components/tracking/ConsentTracking.tsx'),'utf8');assert(tracking.includes("consent?.analytics?ga4Id:''")&&tracking.includes("consent?.marketing?metaPixelId:''"));
 console.log('PASS: cookie component hook harness: no auto-open with tracking enabled, footer open, close without consent, reject/accept, revocation reload, storage error and focus return.');
 const crm=load('lib/lead-crm'),store=load('lib/lead-crm-store'),actions=load('app/admin/(protected)/leads/actions');
 assert.equal(crm.leadUrl({kind:'enrollment'}),'/admin/leads?kind=enrollment'); let next,seen=[],first;do{const p=await store.readLeadPage({after:next});if(!first)first=p;seen.push(...p.docs.map(d=>d.id));next=p.next;}while(next);assert.equal(seen.length,130);assert.equal(new Set(seen).size,130);
 const second=await store.readLeadPage({after:first.next});const previous=await store.readLeadPage({before:second.previous});assert.deepEqual(previous.docs.map(d=>d.id),first.docs.map(d=>d.id));
 const filtered=await store.readLeadPage({status:'new',kind:'enrollment'});assert(filtered.docs.every(d=>d.get('status')==='new'&&d.get('intent')==='enrollment'));assert.equal(filtered.docs.length,25);assert((await store.readLeadPage({after:'not-found'})).staleCursor);
 rows.set('lead-001',{...rows.get('lead-001'),priority:'urgent'});const priorityPage=await store.readLeadPage({priority:'urgent'});assert.deepEqual(priorityPage.docs.map(d=>d.id),['lead-001']);assert.equal(crm.leadUrl({priority:'urgent'}),'/admin/leads?priority=urgent');rows.set('lead-001',{...rows.get('lead-001'),source:'course'});assert.deepEqual((await store.readLeadPage({priority:'urgent',source:'course'})).docs.map(d=>d.id),['lead-001']);assert.equal((await store.readLeadPage({priority:'urgent',source:'contact'})).docs.length,0);assert.equal(crm.leadUrl({source:'course'}),'/admin/leads?source=course');
 const id=seen[0],form=new FormData();Object.entries({id,status:'qualified',priority:'high',followUpDate:'2028-02-29',internalNotes:'Private fixture',revision:''}).forEach(([k,v])=>form.set(k,v));assert(crm.validateCrmForm(form));
 authorized=false;await assert.rejects(actions.saveLeadCrm(form),/unauthorized/);await assert.rejects(actions.deleteLead(form),/unauthorized/);assert.equal(writes,0);authorized=true;
 form.set('followUpDate','2027-02-29');assert.equal(crm.validateCrmForm(form),null);await assert.rejects(actions.saveLeadCrm(form),e=>e.url.includes('result=invalid'));assert.equal(writes,0);form.set('followUpDate','2028-02-29');
 await assert.rejects(actions.saveLeadCrm(form),e=>e.url.includes('result=saved'));assert.equal(rows.get(id).status,'qualified');assert.equal(rows.get(id).name,'Test fixture');assert.equal(rows.get(id).internalNotes,'Private fixture');assert.equal(writes,1);
 await assert.rejects(actions.saveLeadCrm(form),e=>e.url.includes('result=conflict'));assert.equal(writes,1);form.set('revision',rows.get(id).crmRevision);fail=true;await assert.rejects(actions.saveLeadCrm(form),e=>e.url.includes('result=error'));fail=false;assert.equal(writes,1);
 assert.equal(crm.followUpLabel('2026-12-03','new','2026-12-04'),'Overdue');assert.equal(crm.followUpLabel('2026-12-04','closed','2026-12-04'),'');assert.equal(crm.todayKarachi(new Date('2026-12-03T20:00:00Z')),'2026-12-04');
 await assert.rejects(actions.deleteLead(form),e=>e.url.includes('result=deleted'));assert(!rows.has(id));
 console.log('PASS: 130 fixture leads, equal-timestamp cursor navigation, database filters, stale cursor, validation, admin authentication, conflict protection, update preservation, write errors and delete. Firestore mocked.');
})().catch(e=>{console.error(e);process.exitCode=1});
