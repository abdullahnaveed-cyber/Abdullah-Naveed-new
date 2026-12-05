// Real TypeScript type check for the advisory registry, not transpilation alone.
const ts=require('typescript'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const config=ts.readConfigFile(path.join(root,'tsconfig.json'),ts.sys.readFile);
const options={...ts.parseJsonConfigFileContent(config.config,ts.sys,root).options,incremental:false,noEmit:true};
const virtual=path.join(root,'__consulting_settings_contract__.ts');
const content=`import type { Settings, SettingsKey } from './lib/settings';
import { CONSULTING_ADVISORY_DEFAULTS } from './lib/consulting-copy';
import type { CopyKey } from './lib/site-copy';
type AdvisoryKey = keyof typeof CONSULTING_ADVISORY_DEFAULTS;
type AssertNever<T extends never> = T;
type Registered = AssertNever<Exclude<AdvisoryKey, SettingsKey>>;
type CopyRegistered = AssertNever<Exclude<AdvisoryKey, CopyKey>>;
declare const cfg: Settings;
declare const key: AdvisoryKey;
const text: string = cfg[key];
// @ts-expect-error unknown settings keys must not be accepted
const bad: string = cfg['copy_consulting_nonexistent'];`;
const host=ts.createCompilerHost(options), original=host.getSourceFile.bind(host);
host.getSourceFile=(f,...args)=>path.resolve(f)===virtual?ts.createSourceFile(f,content,ts.ScriptTarget.Latest,true):original(f,...args);
const read=host.readFile.bind(host),exists=host.fileExists.bind(host);
host.readFile=f=>path.resolve(f)===virtual?content:read(f);host.fileExists=f=>path.resolve(f)===virtual||exists(f);
const program=ts.createProgram([virtual,path.join(root,'app/consulting/page.tsx')],options,host);
const relevant=new Set([virtual,...['lib/settings.ts','lib/site-copy.ts','lib/consulting-copy.ts','app/consulting/page.tsx','lib/edit-sections.ts'].map(f=>path.join(root,f))]);
const diagnostics=program.getSemanticDiagnostics().filter(d=>d.file&&relevant.has(d.file.fileName));
// Missing React JSX declarations can cause false children-prop diagnostics.
// This contract specifically checks the registry, key indexing and local type relationships.
const failed=diagnostics.filter(d=>d.file.fileName===virtual||[2322,2344,2345,2339,2551,2536,7053,2578,2739,2769].includes(d.code));
assert.equal(failed.length,0,ts.formatDiagnosticsWithColorAndContext(failed,{getCurrentDirectory:()=>root,getCanonicalFileName:f=>f,getNewLine:()=> '\n'}));
console.log('PASS: all advisory keys are actual Settings and CopyKey members; typed cfg[key] works; unknown key is rejected. Targeted semantic checks, not a complete Next.js build.');
