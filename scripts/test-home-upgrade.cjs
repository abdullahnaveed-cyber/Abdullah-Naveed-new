// Run after npm install: node scripts/test-home-upgrade.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const modules = new Map();
let configured = true;
let rows = {};
const doc = (id, data) => ({ id, exists: !!data, data: () => data });
const collection = name => {
  const docs = () => Object.entries(rows[name] || {}).map(([id, d]) => doc(id, d));
  const snap = list => ({ docs: list, empty: !list.length });
  return { get: async () => snap(docs()), doc: id => ({ get: async () => doc(id, rows[name]?.[id]) }),
    where: (field, op, value) => ({ get: async () => { assert.equal(op, '=='); return snap(docs().filter(d => d.data()[field] === value)); } }) };
};
const firebase = { get firebaseConfigured() { return configured; }, adminDb: () => ({ collection }) };
function load(file) {
  if (modules.has(file)) return modules.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { fileName: file, reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true } });
  assert.equal((out.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error).length, 0);
  const m = { exports: {} }; modules.set(file, m);
  new Function('require','module','exports',out.outputText)(name => {
    if (name === './firebase-admin' || name === '@/lib/firebase-admin') return firebase;
    if (name === 'gray-matter') return () => { throw new Error('sample posts must not be read'); };
    if (name.startsWith('@/') || name.startsWith('./')) return load(name.startsWith('@/') ? path.join(root, name.slice(2) + '.ts') : path.resolve(path.dirname(file), name + '.ts'));
    return require(name);
  },m,m.exports);
  return m.exports;
}
async function main() {
  const c = load(path.join(root,'lib/content.ts'));
  const h = load(path.join(root,'lib/home-content.ts'));
  const b = load(path.join(root,'lib/blog.ts'));
  const l = load(path.join(root,'lib/home-layout.ts'));
  const a = load(path.join(root,'lib/activities.ts'));
  const logo = 'data:image/png;base64,AAAA';
  assert.equal((await c.getAffiliations()).length, 0);
  rows.affiliations = { first: {name:'SMIT', status:'past', logo, href:'https://example.org', order:1}, hidden: {name:'NexSkill', hidden:true}, added: {name:'New Institute', status:'current', order:2} };
  const orgs = await c.getAffiliations();
  assert.equal(orgs.filter(o => o.name === 'SMIT').length,1);
  assert.equal(orgs.find(o => o.name === 'SMIT').logo,logo);
  assert.equal(orgs.find(o => o.name === 'SMIT').status,'past');
  assert.ok(!orgs.some(o => o.name === 'NexSkill'));
  assert.ok(!orgs.some(o => o.name === 'ASWA Digital')); // no fabricated default records
  assert.ok(orgs.some(o => o.name === 'New Institute'));
  rows.work = { a:{title:'Legacy project',client:'Existing',summary:'Original',order:1,image:logo}, b:{title:'Hidden home',hideOnHome:true,order:2}, c:{title:'New',challenge:'C',strategy:'S',execution:'E',results:'R',order:3,href:'https://example.org'}, d:{title:'Fourth',order:4}, e:{title:'Fifth',order:5} };
  const work = await c.getWork();
  assert.equal(work.length,5);
  assert.deepEqual(h.homeWork(work).map(w=>w.id),['a','c','d']);
  assert.equal((await c.getWorkItem('a')).summary,'Original');
  assert.equal((await c.getWorkItem('c')).results,'R');
  assert.equal(await c.getWorkItem('missing'),undefined);
  assert.equal(await c.getWorkItem('../bad'),undefined);
  assert.equal(h.workPath('a'),'/work-with-me/a');
  assert.equal(h.workPath('../bad'),undefined);
  for (const bad of ['javascript:alert(1)','//evil.test','/\\evil.test','https://u:p@evil.test']) assert.equal(h.safeLink(bad),undefined);
  rows.testimonials = { a:{name:'Old client',quote:'Feedback',order:2}, b:{name:'Student',quote:'Feedback',audience:'student',image:logo,videoUrl:'https://www.youtube.com/watch?v=dQw4w9WgXcQ'}, c:{name:'Hidden',quote:'Private',hidden:true}, d:{name:'Client 2',quote:'Feedback',order:1}, e:{name:'Empty',quote:''} };
  const ts = await c.getAudienceTestimonials();
  assert.deepEqual(ts.client.map(t=>t.name),['Client 2','Old client']);
  assert.equal(ts.student[0].image,logo);
  assert.equal(ts.student[0].videoUrl,'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.deepEqual(await b.getLatestPublishedPosts(),[]);
  rows.posts = { one:{title:'One',published:true,date:'2025-01-01'}, two:{title:'Two',published:true,date:'2025-02-01'}, three:{title:'Three',published:true,date:'2025-03-01',image:logo}, four:{title:'Four',published:true,date:'2025-04-01'}, draft:{title:'Draft',published:false,date:'2030-01-01'} };
  const posts = await b.getLatestPublishedPosts();
  assert.deepEqual(posts.map(p=>p.slug),['four','three','two']);
  assert.equal(posts[1].image,logo);
  rows.settings = {site:{homeOrder:'hero,path,about,proof,problems,method,work,testimonials,guide,faq',homeHidden:'testimonials'}};
  const layout = await l.getHomeLayout();
  assert.ok(layout.findIndex(x=>x.key==='activities') < layout.findIndex(x=>x.key==='testimonials'));
  assert.ok(layout.findIndex(x=>x.key==='insights') < layout.findIndex(x=>x.key==='guide'));
  assert.equal(layout.find(x=>x.key==='testimonials').visible,false);
  assert.deepEqual(h.mergeSectionOrder(['a','b','c'],['c','c','a','unknown']),['b','c','a']);
  rows.activities = { live:{title:'Live',published:true,featured:true,date:'2025-01-01'}, nonfeatured:{title:'Other',published:true,featured:false,date:'2026-01-01'}, draft:{title:'Draft',published:false,featured:true,date:'2027-01-01'} };
  assert.deepEqual((await a.getActivities()).filter(x=>x.featured).map(x=>x.slug),['live']);
  configured=false;
  assert.deepEqual(await b.getLatestPublishedPosts(),[]);
  assert.equal((await c.getAffiliations()).length,0);
  console.log('Home upgrade mock tests passed: saved-only affiliations, project selection and details, unsafe URLs, testimonial visibility and ordering, published articles, layout migration, activity visibility.');
}
main().catch(e=>{console.error(e);process.exitCode=1});
