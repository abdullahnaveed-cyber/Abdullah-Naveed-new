/* R0 release gate: run after a successful npm ci. Fails immediately on a failed check. */
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'..');
function run(cmd,args){console.log('\n> '+[cmd,...args].join(' '));const r=spawnSync(cmd,args,{cwd:root,stdio:'inherit',shell:false});if(r.error||r.status!==0){console.error('Release gate failed. Do not deploy.');process.exit(r.status||1);}}
for(const dep of ['next','typescript','react','firebase-admin','pdfkit','@types/pdfkit','@fontsource/poppins','read-excel-file'])if(!fs.existsSync(path.join(root,'node_modules',dep,'package.json'))){console.error('Dependencies missing. Run npm ci first.');process.exit(1);}
for(const script of ['check-todo.mjs','check-app-contracts.cjs','test-data-only.cjs','test-app-catalog.cjs','test-seo-health.cjs','test-service-pages.cjs','test-search-ai-optimization.cjs','test-url-redirects.cjs','test-discovery.cjs','test-search-console.cjs','test-geo-publishing.cjs','test-public-search.cjs','test-ui-experience.cjs','test-final-ui.cjs','test-cookie-crm.cjs','test-content-moderation.cjs','test-priority-tools.cjs','test-recovery-privacy.cjs','test-testimonial-review-hotfix.cjs','test-admin-dashboard.cjs','test-appointments.cjs','test-enrollment.cjs','test-integration-files.cjs','test-integrations.cjs','test-search-listings.cjs','test-faq-import.cjs','test-faq-preview.cjs','test-private-faq.cjs','test-testimonial-submissions.cjs','test-review-notifications.cjs','test-testimonial-video.cjs','test-request-security.cjs','test-remaining-development.cjs'])run(process.execPath,[path.join('scripts',script)]);
run(process.execPath,[path.join('node_modules','typescript','bin','tsc'),'--noEmit']);
run(process.execPath,[path.join('node_modules','next','dist','bin','next'),'build']);
console.log('\nLocal release gate passed. Live staging checks, Firebase backup/restore and dependency audit still required.');
