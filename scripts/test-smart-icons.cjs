// Run with node scripts/test-smart-icons.cjs after npm install.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const js = ts.transpileModule(fs.readFileSync('lib/smart-icons.ts','utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const mod = {exports:{}}; new Function('module','exports',js)(mod,mod.exports);
const {autoIcon,resolveIcon,safeIconUrl,readIconFields,isIconName,iconNames,iconCollections}=mod.exports;
let n=0;
function check(actual,expected){assert.deepEqual(actual,expected);n++;}
for(const [title,key] of [['Brand Strategy','target'],['AI Marketing','bot'],['Shopify & E-Commerce','shopping'],['Graphic Designing with AI','palette'],['Video Animation','film'],['AI & Automation','workflow'],['Search Engine Optimization (SEO)','search'],['Performance Marketing','chart'],['Product Sourcing','package'],['Generative AI','sparkles'],['Alumni Meetup','users'],['Student Exams','checklist'],['Guest Speaker','presentation']]) check(autoIcon(title),key);
check(autoIcon('A new service','service'),'briefcase');check(autoIcon('A new course','course'),'book');check(autoIcon('New session','activity','Workshops'),'presentation');check(autoIcon('Bachelor of Commerce','education'),'calculator');check(autoIcon('AI Marketing','service','web development'),'bot');
const png='data:image/png;base64,YWJj';
check(resolveIcon({iconUrl:png},'Brand Strategy','service').url,png);
check(resolveIcon({iconMode:'auto',iconUrl:png},'AI Marketing','service'),{name:'bot',url:undefined});
check(resolveIcon({iconMode:'manual',iconName:'film',iconUrl:png},'AI Marketing','service'),{name:'film',url:undefined});
check(resolveIcon({iconMode:'manual',iconName:'__proto__'},'AI Marketing','service').name,'bot');
check(resolveIcon({iconMode:'custom'},'AI Marketing','service','',png).url,png);
check(resolveIcon({iconMode:'custom'},'AI Marketing','service').name,'bot');
check(safeIconUrl('javascript:alert(1)'),undefined);check(safeIconUrl('//evil.example/i.png'),undefined);check(safeIconUrl('data:image/svg+xml,<svg>'),undefined);check(safeIconUrl('/media/icon?v=1'),'/media/icon?v=1');check(safeIconUrl('https://user:pass@example.org/icon.png'),undefined);check(safeIconUrl('https://example.org/icon.png'),'https://example.org/icon.png');check(isIconName('constructor'),false);check(readIconFields({iconName:'bad',iconUrl:'javascript:foo'}),{iconMode:undefined,iconName:undefined,iconUrl:undefined});check(Object.keys(iconCollections).length,9);check(Object.keys(iconNames).length,34);
console.log(`${n} smart icon checks passed.`);
