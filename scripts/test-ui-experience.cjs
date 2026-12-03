const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const {layout,nav,admin,recovery}=require('./install-ui-experience.cjs');
const root=path.resolve(__dirname,'..');
for(const [name,fn] of [
 ['app/layout.tsx',layout],['components/layout/Nav.tsx',nav],['components/admin/AdminShell.tsx',admin],
 ['app/not-found.tsx',s=>recovery('app/not-found.tsx',s)],['app/error.tsx',s=>recovery('app/error.tsx',s)]
]){
 const source=fs.readFileSync(path.join(root,name),'utf8');
 assert.equal(fn(source),source,`${name}: installer not applied or not idempotent`);
 assert.equal(ts.createSourceFile(name,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX).parseDiagnostics.length,0);
}
assert.throws(()=>nav('export const Nav = null;'),/Unexpected/);
assert.throws(()=>admin('export const AdminShell = null;'),/Unexpected/);
assert.throws(()=>recovery('app/not-found.tsx','export default function Custom(){return null;}'),/Customized/);
const n=fs.readFileSync(path.join(root,'components/layout/Nav.tsx'),'utf8');
assert.match(n,/data-ui-menu-toggle/);assert.match(n,/querySelector<HTMLButtonElement>\("\[data-ui-menu-toggle\]"\)\?\.focus/);
assert.match(n,/nav-book-call/);assert.match(n,/navLinks\.map/);
const a=fs.readFileSync(path.join(root,'components/admin/AdminShell.tsx'),'utf8');
assert.match(a,/data-ui-admin-content/);assert.match(a,/action=\{signOut\}/);
const css=fs.readFileSync(path.join(root,'app/ui-experience.css'),'utf8');
assert.match(css,/min-height: 44px/);assert.match(css,/prefers-reduced-motion/);assert.match(css,/var\(--brand\)/);
assert.doesNotMatch(css,/overflow-x:\s*hidden/); // don't mask page-wide overflow
console.log('UI integration, TSX syntax, repeat-run, fail-closed and shared contract checks passed.');
