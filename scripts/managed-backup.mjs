// Optional operator tool. Requires an authenticated Firebase CLI and explicit project ID.
// Only lists or creates a DAILY schedule; never changes retention on an existing schedule or deletes/restores data.
import { spawnSync } from 'node:child_process';
const [project,operation,...extra] = process.argv.slice(2);
if (!project || !/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(project) || extra.length || !['status','create-daily-28d'].includes(operation)) {
  console.error('Usage: node scripts/managed-backup.mjs YOUR_FIREBASE_PROJECT_ID status|create-daily-28d');
  process.exit(2);
}
// On Windows run from a Unix-compatible shell or use the documented direct Firebase CLI commands.
const list=['firestore:backups:schedules:list','--database','(default)','--project',project];
const create=['firestore:backups:schedules:create','--database','(default)','--recurrence','DAILY','--retention','4w','--project',project];
const args=operation==='status'?list:create;
console.log('Target project:',project,'database: (default)');
console.log(operation==='status'?'Read-only schedule listing.':'Explicitly requesting a paid managed daily backup schedule with four-week retention. Existing schedules are not updated or deleted.');
const result=spawnSync('firebase',args,{stdio:'inherit',shell:false});
if(result.error){console.error('Firebase CLI not available. Use the console or documented commands.');process.exit(1);}
if(result.status!==0){console.error('Provider operation did not succeed. Inspect the console; do not assume a backup exists.');process.exit(result.status||1);}
console.log(operation==='status'?'Verify that backups actually finish successfully.':'Schedule creation returned success. Verify completed backups and perform an isolated restore drill.');
