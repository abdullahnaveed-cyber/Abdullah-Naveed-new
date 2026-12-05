const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(f){const m={exports:{}};const code=ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;new Function('module','exports',code)(m,m.exports);return m.exports;}
const s=load('lib/profit-suite.ts'),report=load('lib/profit-report.ts');
const run=(b,values,model='shopify')=>s.calculateSuite(b,model,Object.fromEntries(Object.entries(values).map(([k,v])=>[k,String(v)])));
const metric=(r,label)=>r.metrics.find(x=>x.label===label)?.value;
const cases=[
 ['ecommerce',{price:100,units:100,cost:30,shipping:5,packaging:2,returns:10,returnCost:3,fee:5,payment:2,ads:500,fixed:100,tax:50},4290],
 ['general',{revenue:10000,cogs:4000,salary:1000,rent:500,utilities:200,ads:100,fixed:100,tax:100},4000],
 ['service',{revenue:10000,clients:5,hours:100,delivery:3000,outsourcing:1000,software:300,ads:200,fixed:500,tax:100},4900],
 ['manufacturing',{produced:100,waste:10,units:45,price:100,materials:1800,labour:900,machinery:900,fixed:300,tax:100},2300],
 ['food',{price:100,units:100,cost:30,waste:10,packaging:2,fee:10,salary:1000,rent:500,fixed:200,tax:100},3700],
 ['trade',{foreign:2,exchange:100,imported:100,units:50,price:500,freight:1000,duty:10,clearing:500,transport:400,fixed:500,tax:100},12400],
 ['saas',{price:100,units:100,newCustomers:10,churn:5,acquisition:500,cost:20,fee:5,hosting:500,development:1000,fixed:200,tax:100},5200],
 ['digital',{price:100,units:100,returns:10,fee:5,affiliate:5,cost:2,creation:1000,ads:500,fixed:100,tax:100},6200],
];
for(const [b,v,expected] of cases){const r=run(b,v);assert.equal(r.ok,true,b);assert.equal(r.profit,expected,b);assert(Math.abs(r.revenue-r.costs-r.profit)<.001,b);assert.equal(run(b,{}).ok,false,b);assert.equal(run(b,{...v,tax:-1}).ok,false,b);assert.equal(run(b,{...v,target:100}).ok,false,b);}
for(const model of s.SELLING_MODELS){assert.equal(run('ecommerce',cases[0][1],model.id).profit,4290,model.id);assert(s.fieldsFor('ecommerce',model.id).some(f=>f.label===model.fee));assert(s.fieldsFor('ecommerce',model.id).some(f=>f.label===model.unitExtra));assert.equal(run('ecommerce',{...cases[0][1],extraUnit:2},model.id).profit,4110);}
let r=run('general',{revenue:1000,cogs:500,target:25,goal:100});assert.equal(metric(r,'Revenue for target margin (costs held constant)'),666.67);assert.equal(metric(r,'Revenue for target profit (costs held constant)'),600);
r=run('ecommerce',{price:100,units:10,cost:30,fee:10,fixed:100,target:20,goal:100});assert.equal(metric(r,'Minimum unit price for target margin'),57.15);assert.equal(metric(r,'Units for target net profit'),4);assert.equal(metric(r,'Break-even units (entered tax included)'),2);
assert.equal(run('ecommerce',{price:100,units:5,cost:20,fee:80,payment:30}).ok,false);
assert.equal(run('manufacturing',{produced:100,waste:20,units:81,price:5,materials:10}).ok,false);
assert.equal(run('trade',{foreign:1,exchange:0,imported:1,units:1,price:10}).ok,false);
assert.equal(run('digital',{price:5,units:1.5}).ok,false);
r=run('saas',{price:100,units:0,newCustomers:0,churn:0,acquisition:100});assert.equal(r.profit,-100);assert.equal(metric(r,'CAC'),null);assert.equal(metric(r,'Estimated contribution LTV'),null);assert.equal(r.margin,null);
for(const x of [null,{}, {visible:true},{visible:true,calculatorModes:{ecommerce:true}}, {visible:false,calculatorModes:{general:true}}, {visible:'true',calculatorModes:{general:true}}])assert.equal(s.readProfitVisibility(x).publicBusinesses.length,0);
assert.deepEqual(s.readProfitVisibility({visible:true,calculatorModes:{ecommerce:true,shopify:true,cod:'true',general:true}}).publicBusinesses,['ecommerce','general']);assert.deepEqual(s.readProfitVisibility({visible:true,calculatorModes:{ecommerce:true,shopify:true,cod:'true'}}).publicModels,['shopify']);assert.deepEqual(s.readProfitVisibility({visible:true,calculatorModes:{shopify:true}}).publicModels,[]);
const rows=[['Business','Food & Restaurant'],['Net profit','PKR -100'],['Escaping','A (B) \\ C'],['Untrusted','=1+1'],...Array.from({length:80},(_,i)=>['Metric '+i,'100'])];const csv=report.reportCsv(rows);assert(csv.includes('"\'=1+1"'));assert(csv.includes('"PKR -100"'));const pdf=Buffer.from(report.reportPdf(rows));assert(pdf.toString().startsWith('%PDF-1.4'));const offset=Number(pdf.toString().match(/startxref\n(\d+)/)[1]);assert.equal(pdf.subarray(offset,offset+4).toString(),'xref');assert(pdf.toString().includes('/Count 3'));if(process.env.PROFIT_PDF_FIXTURE)fs.writeFileSync(process.env.PROFIT_PDF_FIXTURE,pdf);
console.log('PASS: 8 business formulas, 7 selling models, target margin/profit, validation, visibility, CSV escaping and multipage PDF offsets.');
