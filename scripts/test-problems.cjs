// Run after npm install: node scripts/test-problems.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.join(__dirname, '..');
let rows = [];
let configured = true;
let failRead = false;
const modules = new Map();
const firebase = {
  get firebaseConfigured() { return configured; },
  adminDb: () => ({ collection: name => ({ get: async () => {
    assert.equal(name, 'problems');
    if (failRead) throw new Error('mock unavailable');
    return { empty: !rows.length, docs: rows.map((data, i) => ({ id: String(i), data: () => data })) };
  } }) }),
};
function load(file) {
  if (modules.has(file)) return modules.get(file).exports;
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    fileName: file, reportDiagnostics: true,
  });
  assert.deepEqual((code.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error), [], file);
  const mod = { exports: {} };
  modules.set(file, mod);
  new Function('require', 'module', 'exports', code.outputText)(name => {
    if (name === './firebase-admin') return firebase;
    if (name.startsWith('@/data/') || name.startsWith('./')) {
      const target = name.startsWith('@/') ? path.join(root, name.slice(2) + '.ts') : path.resolve(path.dirname(file), name + '.ts');
      return load(target);
    }
    return require(name);
  }, mod, mod.exports);
  return mod.exports;
}
async function main() {
  const { getProblems } = load(path.join(root, 'lib/content.ts'));
  const { buildProblemItems } = load(path.join(root, 'lib/problems.ts'));
  const cfg = { biz1Title: 'Old visual editor title', biz1Text: 'Old description', stu1Title: 'Old student title' };
  const png = 'data:image/png;base64,AAAA';
  rows = [
    { title: 'AI Marketing', text: 'New AI description', order: 2, forBusiness: true },
    { title: 'Brand Strategy', text: 'New brand description', iconUrl: png, order: 1, forBusiness: true, forStudents: true },
    { title: 'Student card', text: 'Learn practical skills', order: 3, forStudents: true },
    { title: 'Hidden card', order: 0 },
    ...Array.from({ length: 4 }, (_, i) => ({ title: `Extra ${i}`, text: 'More content', order: 4 + i, forBusiness: true })),
  ];
  const base = await getProblems();
  assert.equal(base.source, 'firestore');
  const live = buildProblemItems(base, cfg);
  assert.deepEqual(live.business.map(p => p.title), ['Brand Strategy', 'AI Marketing', 'Extra 0', 'Extra 1', 'Extra 2', 'Extra 3']);
  assert.equal(live.business[0].text, 'New brand description');
  assert.equal(live.business[0].iconUrl, png);
  assert.equal(live.business[1].icon, 'target');
  assert.equal(live.business[1].iconUrl, undefined);
  assert.deepEqual(live.students.map(p => p.title), ['Brand Strategy', 'Student card']);
  rows = [{ title: 'Updated again', text: 'Latest', forBusiness: true }];
  assert.equal(buildProblemItems(await getProblems(), cfg).business[0].title, 'Updated again');
  assert.equal(buildProblemItems(await getProblems(), cfg).students.length, 0);
  rows = [{ title: 'Disabled', forBusiness: false, forStudents: false }];
  assert.deepEqual(buildProblemItems(await getProblems(), cfg), {business: [], students: []});
  rows = [];
  const empty = await getProblems();
  assert.equal(empty.source, 'fallback');
  assert.equal(buildProblemItems(empty, cfg).business[0].title, cfg.biz1Title);
  configured = false;
  assert.equal((await getProblems()).source, 'fallback');
  configured = true;
  failRead = true;
  const log = console.error; console.error = () => {};
  try { assert.equal((await getProblems()).source, 'fallback'); } finally { console.error = log; }
  console.log('Problem cards mock tests passed: data priority, custom icons, ordering, audience, more than four cards, repeat updates, empty and unavailable Firestore.');
}
main().catch(e => { console.error(e); process.exitCode = 1; });
