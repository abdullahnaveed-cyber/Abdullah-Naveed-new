const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
for(const page of ['about','consulting','training','activities','work-with-me','blog','contact']) {
  const file=`app/${page}/page.tsx`, source=read(file);
  const ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  assert.equal(ast.parseDiagnostics.length,0,file);
  for(const marker of ['site-page-hero-grid','site-page-hero-panel','site-page-hero-breadcrumb','site-page-hero-eyebrow','site-page-hero-intro','site-page-hero-actions']) assert.ok(source.includes(marker),`${page}: ${marker}`);
}
const css=read('app/ui-experience.css');
assert.match(css,/\.site-page-hero\.site-page-hero \.site-page-hero-grid \{\s*display: grid; grid-template-columns: minmax\(0, 1fr\)/);
assert.match(css,/@media \(min-width: 1024px\) \{\s*\.site-page-hero\.site-page-hero \.site-page-hero-grid \{ grid-template-columns: minmax\(0, 1.2fr\) minmax\(0, 1fr\)/);
assert.match(css,/\.public-hero\.public-hero-reflow \{[^}]*display: grid;[^}]*min-height: 0;/);
assert.match(css,/\.site-page-hero\.site-page-hero \.site-page-hero-panel \{[\s\S]*?background: var\(--hero-panel-gradient\), var\(--hero-panel-surface\)/);
assert.match(css,/--hero-panel-gradient: radial-gradient\(ellipse at 100% 0%, rgb\(var\(--brand-rgb, 204 153 29\) \/ \.26\), transparent 70%\)/);
assert.match(css,/\.site-page-hero\.site-page-hero \.site-page-hero-panel::before \{ content: none; \}/);
assert.match(css,/align-self: start; margin: 0/);
const consulting=read('app/consulting/page.tsx');
// Approved consulting-only structure.
for(const section of ['services','problems','process','client-feedback','faq']) assert.ok(consulting.includes(`id="${section}"`),section);
assert.ok(!consulting.includes('consulting-fit'));
assert.ok(!consulting.includes('id="selected-work"'));
console.log('PASS: seven page hero contracts, responsive grid rules, and consulting section preservation.');
