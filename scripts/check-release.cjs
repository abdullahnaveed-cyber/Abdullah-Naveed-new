/* R0 release gate: run after a successful npm ci. Fails immediately on a failed check. */
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'..');
function run(cmd,args){console.log('\n> '+[cmd,...args].join(' '));const r=spawnSync(cmd,args,{cwd:root,stdio:'inherit',shell:false});if(r.error||r.status!==0){console.error('Release gate failed. Do not deploy.');process.exit(r.status||1);}}
for(const dep of ['next','typescript','react','firebase-admin','pdfkit','@types/pdfkit','@fontsource/poppins','read-excel-file'])if(!fs.existsSync(path.join(root,'node_modules',dep,'package.json'))){console.error('Dependencies missing. Run npm ci first.');process.exit(1);}
// Every regression file is included, including real icon exports. Mock mode is not used here.
for(const script of ['generate-solar-icons.mjs','check-todo.mjs','check-app-contracts.cjs',...fs.readdirSync(path.join(root,'scripts')).filter(n=>/^test-.*\.cjs$/.test(n)).sort()])run(process.execPath,[path.join('scripts',script)]);
run(process.execPath,[path.join('node_modules','typescript','bin','tsc'),'--noEmit']);
run(process.execPath,[path.join('node_modules','next','dist','bin','next'),'build']);
console.log('\nLocal release gate passed. Live staging checks, Firebase backup/restore and dependency audit still required.');
