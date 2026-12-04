const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const result = ts.transpileModule(read('components/sections/Hero.tsx'), { fileName:'Hero.tsx', reportDiagnostics:true, compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX} });
assert.deepEqual(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error), []);
const jsx=(type,props)=>({type,props});
const rolesComponent=({roles})=>jsx('ol',{children:roles});
const config={heroName:'Abdullah Naveed',heroGreeting:'Hi, I’m {name}.',heroRoles:'Role A\nRole B',heroZoom:'110',heroPosX:'50',heroPosY:'100',heroImage:'/media/hero',heroImageAlt:'Saved portrait',valueStatement:'Saved description.'};
const mod={exports:{}};
new Function('require','module','exports',result.outputText)(id=>{
  if(id==='react/jsx-runtime')return {jsx,jsxs:jsx};
  if(id==='@/data/site')return {site:{name:'Fallback Name'}};
  if(id==='@/lib/settings')return {getSettings:async()=>config};
  if(id==='./HeroRoles')return {HeroRoles:rolesComponent};
  throw Error(id);
},mod,mod.exports);
const nodes=n=>Array.isArray(n)?n.flatMap(nodes):n&&typeof n==='object'?[n,...nodes(n.props?.children)]:[];
const byClass=(tree,cls)=>nodes(tree).find(n=>n.props?.className?.split(' ').includes(cls));
(async()=>{
  for(const greeting of ['Hi, I’m {name}.','Hi, I’m Abdullah Naveed.','Hi, I’m Abdullah.','']){
    config.heroGreeting=greeting;
    const tree=await mod.exports.Hero();
    const heading=byClass(tree,'public-hero-heading');
    const [intro,name,description]=heading.props.children;
    assert.equal(intro.props.children,'Hi, I’m');
    assert.match(intro.props.className,/font-pixel/);
    assert.equal(name.type,'h1');
    assert.equal(name.props['aria-label'],'Abdullah Naveed');
    assert.equal(nodes(tree).filter(n=>n.type==='h1').length,1);
    assert.equal(name.props.children[1].props['aria-hidden'],'true');
    assert.equal(description.props.children,config.valueStatement);
    assert.match(description.props.className,/text-sm leading-snug/);
    assert.doesNotMatch(description.props.className,/font-pixel|absolute/);
    const img=nodes(tree).find(n=>n.type==='img');
    assert.equal(img.props.src,config.heroImage);
    assert.equal(img.props.style.transform,'scale(1.1)');
    assert.deepEqual(nodes(tree).find(n=>n.type===rolesComponent).props.roles,['Role A','Role B']);
  }
  config.heroGreeting='Welcome to my website';
  assert.equal(byClass(await mod.exports.Hero(),'public-hero-greeting').props.children,config.heroGreeting);
  const css=read('app/ui-experience.css');
  assert.match(css,/\.public-hero-heading \{ padding-top: clamp/);
  assert.match(css,/\.public-hero-greeting \{[^}]*font-size: clamp/);
  assert.match(css,/@media \(max-width: 767px\) \{\s*\.public-hero-heading/);
  console.log('PASS: greeting normalization, custom copy, heading order, typography, single accessible H1, portrait controls, unchanged roles and responsive layout rules.');
})().catch(e=>{console.error(e);process.exitCode=1});
