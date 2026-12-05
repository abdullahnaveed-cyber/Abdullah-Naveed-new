// Run from repository root after npm ci. Tests pure policy with the installed TypeScript compiler.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
const cache=new Map();
function load(file){file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;const mod={exports:{}};cache.set(file,mod);const src=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;new Function('require','exports','module',src)(name=>name.startsWith('.')?load(path.resolve(path.dirname(file),name+'.ts')):require(name),mod.exports,mod);return mod.exports;}
const r=load('lib/rich-content.ts');
const blocks=[{kind:'h2',runs:[{text:'Heading'}]},{kind:'p',runs:[{text:'bold',bold:true},{text:' link',href:'https://example.com'}]},{kind:'table',rows:[['a','b'],['1','2']]}];
assert.deepEqual(r.decodeRich(r.serializeRich(blocks)),blocks);
assert.equal(r.decodeRich('{bad'),null);
assert.equal(r.decodeRich(JSON.stringify([{kind:'p',runs:[{text:'x',href:'javascript:alert(1)'}]}]))[0].runs[0].href,undefined);
assert.deepEqual(r.decodeRich('[]'),[]);
assert.equal(r.decodeRich('x'.repeat(180001)),null);
assert.equal(r.plainBody(r.legacyBlocks('courses',{overview:'Public',topics:'private secret'})).includes('private secret'),false);
assert.match(r.plainBody(r.legacyBlocks('services',{overview:'old',serviceAnswers:'What?\nAnswer',deliverables:'One\nTwo'})),/Answer/);
assert.equal(r.legacyBlocks('services',{overview:'old',richBody:'[]'}).length,0);
assert.match(r.markdownMirror(blocks),/^## Heading/);
assert.equal(r.legacyBlocks('posts',{content:'## Heading\n\n**bold**'})[1].runs[0].bold,true);
console.log('Rich description policy: 10 assertions passed.');
