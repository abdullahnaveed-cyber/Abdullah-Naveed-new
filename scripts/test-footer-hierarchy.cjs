const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const css=read('app/ui-experience.css');
const footer=read('components/layout/Footer.tsx');
const marquee=read('components/layout/FooterMarquee.tsx');
for(const [file,source] of [['Footer.tsx',footer],['FooterMarquee.tsx',marquee]]) {
  assert.equal(ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX).parseDiagnostics.length,0);
}
assert.ok(footer.indexOf('footer-brand')<footer.indexOf('site-footer-social'));
assert.ok(footer.indexOf('site-footer-social')<footer.indexOf('Footer navigation'));
assert.match(footer,/cfg\.footerLogoImage \|\| cfg\.logoImage/);
assert.match(footer,/'--footer-accent': '#CC991D'/);
assert.match(footer,/'--footer-bg': bg/);
assert.match(footer,/data-footer-release="08\.5"/);
assert.match(footer,/<CookiePreferencesButton \/>/);
for(const href of ['/contact#book','/newsletter','/privacy','/terms','/testimonials','/icon-credits.txt']) assert.ok(footer.includes(`href="${href}"`),href);
assert.match(footer,/newsletterEnabled\(\)/);
assert.match(footer,/<LeadForm/);
assert.doesNotMatch(marquee,/Pause|Resume|<button|data-paused/);
assert.match(css,/\.site-footer \.site-footer-social \{ background: var\(--footer-accent\); color: var\(--footer-bg\)/);
assert.match(css,/\.site-footer \.footer-legal-inner \{ display:flex; flex-wrap:wrap/);
assert.match(css,/\.site-page-hero\.site-page-hero \.site-page-hero-panel \{[\s\S]*?background: var\(--hero-panel-gradient\), var\(--hero-panel-surface\)/);
assert.match(css,/--hero-panel-gradient: radial-gradient\(ellipse at 100% 0%, rgb\(var\(--brand-rgb, 204 153 29\) \/ \.26\), transparent 70%\)/);
assert.match(css,/\.site-page-hero\.site-page-hero \.site-page-hero-panel::before \{ content: none; \}/);
console.log('PASS: grouped footer, configured social links and logo, gold icons, intact forms and legal routes, no standalone pause button, common gradient hero theme.');
