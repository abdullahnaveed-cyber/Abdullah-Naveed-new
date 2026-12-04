const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
function once(s, old, next, label) {
  if (s.includes(next)) return s;
  if (s.split(old).length !== 2) throw new Error(`Unexpected ${label}; no integration files changed. Manual review required.`);
  return s.replace(old, next);
}
function syntax(name,s) {
  const tree=ts.createSourceFile(name,s,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  if(tree.parseDiagnostics.length)throw Error(`TSX syntax error: ${name}`);
  return s;
}
function layout(s) { return once(s,'import "./globals.css";','import "./globals.css";\nimport "./ui-experience.css";','root CSS import'); }
function nav(s) {
  // The later unified header supersedes this historical installer; never downgrade it.
  if (s.includes('data-ui-nav-row data-scrolled={scrolled}') && s.includes('className="public-book-call hidden xl:inline-flex"') && s.includes('data-ui-menu-toggle') && s.includes('inert={!open}')) return syntax('Nav.tsx',s);
  s=once(s,'<header\n      className={cn(','<header\n      data-ui-public-header\n      className={cn(','public header');
  s=once(s,'<div className="flex min-h-16 items-center justify-between gap-2','<div data-ui-nav-row className="flex min-h-16 items-center justify-between gap-2','navigation row');
  s=once(s,'<div className="flex shrink-0 items-center justify-end gap-2','<div data-ui-nav-actions className="flex shrink-0 items-center justify-end gap-2','navigation actions');
  s=once(s,'aria-controls="mobile-menu"','data-ui-menu-toggle\n              aria-controls={open ? "mobile-menu" : undefined}','mobile menu toggle');
  s=once(s,'const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);',`const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        document.querySelector<HTMLButtonElement>("[data-ui-menu-toggle]")?.focus();
      }
    };`,'mobile Escape handler');
  return syntax('Nav.tsx',s);
}
function admin(s) {
  if (s.includes('data-ui-admin className={styles.shell}') && s.includes('data-ui-admin-content className={`min-w-0 flex-1 ${styles.workspace}`}') && s.includes('action={signOut}')) return syntax('AdminShell.tsx',s);
  s=once(s,'<div className={styles.shell}>','<div data-ui-admin className={styles.shell}>','admin shell');
  s=once(s,'<div className="min-w-0 flex-1">\n        <div className="mx-auto flex max-w-[1380px]','<div data-ui-admin-content className="min-w-0 flex-1">\n        <div className="mx-auto flex max-w-[1380px]','admin content');
  return syntax('AdminShell.tsx',s);
}
const recovery404=`import Link from "next/link";

export default function NotFound() {
  return (
    <section className="ui-recovery" aria-labelledby="recovery-heading">
      <div className="ui-recovery-card">
        <div>
          <p className="ui-recovery-kicker">Page not found</p>
          <h1 id="recovery-heading" className="ui-recovery-title">This page is not available.</h1>
          <p className="ui-recovery-copy">The link may be old or mistyped. Return to the homepage to continue exploring, or contact us for help.</p>
          <div className="ui-recovery-actions">
            <Link href="/" data-cta="404-home" className="ui-recovery-primary">Back to homepage</Link>
            <Link href="/contact" className="ui-recovery-secondary">Contact</Link>
          </div>
        </div>
        <aside className="ui-recovery-aside" aria-label="Page status">
          <span className="ui-recovery-symbol" aria-hidden="true">404</span>
          <p>Use the main navigation to find another page.</p>
        </aside>
      </div>
    </section>
  );
}
`;
const recoveryError=`"use client";
import Link from "next/link";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="ui-recovery" aria-labelledby="error-heading">
      <div className="ui-recovery-card">
        <div>
          <p className="ui-recovery-kicker">Temporary interruption</p>
          <h1 id="error-heading" className="ui-recovery-title">Something went wrong.</h1>
          <p className="ui-recovery-copy">The page could not load. Try again, or return to the homepage.</p>
          <div className="ui-recovery-actions">
            <button type="button" onClick={reset} data-cta="error-retry" className="ui-recovery-primary">Try again</button>
            <Link href="/" className="ui-recovery-secondary">Back to homepage</Link>
          </div>
        </div>
        <aside className="ui-recovery-aside" aria-label="Recovery guidance">
          <span className="ui-recovery-symbol" aria-hidden="true">!</span>
          <p>If this continues, use the contact page to report the issue.</p>
        </aside>
      </div>
    </section>
  );
}
`;
// Replace only known original recovery files. Do not discard user customizations.
const crypto=require('node:crypto');
function hash(s){return crypto.createHash('sha256').update(s.replace(/\r\n/g,'\n').trim()).digest('hex');}
const originals={ 'app/not-found.tsx':'afe3a5bab9cf6f9a1779923fa16d48216aab0f2929465e8519ec1b0e9c6b47c7', 'app/error.tsx':'c081fa3caafce00f373dc417e9930dfec102f2667283d923b2067c86243aa920' };
function recovery(name,s) {
  const next=name==='app/not-found.tsx'?recovery404:recoveryError;
  if(s.trim()===next.trim())return s;
  if(hash(s)!==originals[name])throw Error(`Customized ${name}; manual integration required. No integration files changed.`);
  return syntax(name,next);
}
function install(check=process.argv.includes('--check')) {
  if(!fs.existsSync(path.join(root,'app/ui-experience.css')))throw Error('Missing app/ui-experience.css; extract complete ZIP first.');
  const entries=[['app/layout.tsx',layout],['components/layout/Nav.tsx',nav],['components/admin/AdminShell.tsx',admin],['app/not-found.tsx',s=>recovery('app/not-found.tsx',s)],['app/error.tsx',s=>recovery('app/error.tsx',s)]];
  const changes=[];
  for(const [name,fn] of entries){const p=path.join(root,name);const old=fs.readFileSync(p,'utf8');const next=syntax(name,fn(old));if(next!==old)changes.push([p,next]);}
  if(!check)for(const [p,s] of changes)fs.writeFileSync(p,s);
  console.log(check?'UI preflight passed:':'UI integration complete:',changes.map(([p])=>path.relative(root,p)));
}
module.exports={layout,nav,admin,recovery,install};
if(require.main===module){try{install();}catch(e){console.error(e.message);process.exitCode=1;}}
