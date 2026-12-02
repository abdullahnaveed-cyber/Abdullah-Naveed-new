/* Local source contract audit. Does not substitute for next build. */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const config = ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile);
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
const source = parsed.fileNames.filter(f => !f.includes(`${path.sep}.next${path.sep}`) && !f.endsWith('.d.ts'));
const pages = source.filter(f => f.startsWith(path.join(root,'app')+path.sep) && /[\\/]page\.tsx?$/.test(f));
const virtual = path.join(root, '__app_contract_audit__.ts');
const lines = [
  'type PageProps = { params?: Promise<Record<string, any>>; searchParams?: Promise<any> };',
  'type FirstArg<T> = T extends (...args: [infer P, any]) => any ? unknown extends P ? any : P : never;',
  'type Check<T extends PageProps> = T;',
  'type NoExtra<T extends Record<keyof T, never>> = T;',
  'type Extra<T> = 0 extends (1 & T) ? {} : Omit<T, keyof PageProps>;',
  // This deliberate negative case ensures optional/default props are rejected.
  '// @ts-expect-error Optional page argument must fail the PageProps constraint.',
  'type Bad = Check<FirstArg<(p?: {searchParams?: Promise<{course?:string}>}) => unknown>>;',
];
for (const [i, file] of pages.entries()) {
  const modulePath = './' + path.relative(root,file).split(path.sep).join('/').replace(/\.tsx?$/,'');
  lines.push(`import type * as P${i} from ${JSON.stringify(modulePath)};`);
  lines.push(`type Page${i} = Check<FirstArg<typeof P${i}.default>>;`);
  lines.push(`type Extra${i} = NoExtra<Extra<FirstArg<typeof P${i}.default>>>;`);
  const ast=ts.createSourceFile(file, fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true);
  if(ast.statements.some(s=>ts.isFunctionDeclaration(s)&&s.name?.text==='generateMetadata')) {
    lines.push(`type Meta${i} = Check<FirstArg<typeof P${i}.generateMetadata>>;`);
    lines.push(`type ExtraMeta${i} = NoExtra<Extra<FirstArg<typeof P${i}.generateMetadata>>>;`);
  }
}
const host = ts.createCompilerHost({...parsed.options,incremental:false});
const originalGet = host.getSourceFile.bind(host);
const originalRead = host.readFile.bind(host);
const originalExists = host.fileExists.bind(host);
host.getSourceFile = (f,...args) => path.resolve(f)===virtual ? ts.createSourceFile(f,lines.join('\n'),ts.ScriptTarget.Latest,true) : originalGet(f,...args);
host.readFile = f => path.resolve(f)===virtual ? lines.join('\n') : originalRead(f);
host.fileExists = f => path.resolve(f)===virtual || originalExists(f);
const program = ts.createProgram([...source,virtual],{...parsed.options,incremental:false},host);
const syntax=program.getSyntacticDiagnostics().filter(d=>d.file&&source.includes(d.file.fileName));
const semantic=program.getSemanticDiagnostics();
const localCodes=new Set([2305,2459,2724]);
const contractErrors=semantic.filter(d=>d.file?.fileName===virtual);
const exportErrors=semantic.filter(d=>localCodes.has(d.code)&&/['"](?:@\/|\.\.?\/)/.test(ts.flattenDiagnosticMessageText(d.messageText,' ')));
const localMissing=semantic.filter(d=>d.code===2307&&/module ['"](?:@\/|\.\.?\/)/.test(ts.flattenDiagnosticMessageText(d.messageText,' '))&&!/\.css['"]/.test(ts.flattenDiagnosticMessageText(d.messageText,' ')));
const failures=[...syntax,...contractErrors,...exportErrors,...localMissing];
if(failures.length){console.error(ts.formatDiagnosticsWithColorAndContext(failures,{getCurrentDirectory:()=>root,getCanonicalFileName:f=>f,getNewLine:()=> '\n'}));process.exitCode=1;}
else console.log(`PASS: ${source.length} TS/TSX files; ${pages.length} page prop contracts; local import/export and syntax checks.`);
const deps = ['next','react','@types/react','firebase-admin','zod'];
const missing=deps.filter(d=>!fs.existsSync(path.join(root,'node_modules',d,'package.json')));
if(missing.length) console.warn('Full typecheck/build not verified: missing local dependencies: '+missing.join(', '));
else console.log('Run npm run build to validate full Next.js generated types and dependencies.');
assert(pages.length>0);
