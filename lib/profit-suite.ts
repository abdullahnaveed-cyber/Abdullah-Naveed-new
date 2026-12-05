// Shared calculator definitions and pure arithmetic. No persistence or network.
export const BUSINESS_TYPES = [
  {id:'ecommerce',name:'E-Commerce',description:'Online stores and marketplaces'},
  {id:'general',name:'General Business',description:'Retail, wholesale and trading'},
  {id:'service',name:'Service Business',description:'Agencies, consultants and freelancers'},
  {id:'manufacturing',name:'Manufacturing',description:'Production and factory operations'},
  {id:'food',name:'Food & Restaurant',description:'Restaurants, cafes and food delivery'},
  {id:'trade',name:'Import & Export',description:'International trade and landed costs'},
  {id:'saas',name:'SaaS & Subscription',description:'Recurring software and membership revenue'},
  {id:'digital',name:'Digital Products',description:'Courses, ebooks and templates'},
] as const;
export const SELLING_MODELS = [
  {id:'shopify',name:'Shopify',cost:'Product cost',delivery:'Fulfilment and shipping',fee:'Platform transaction fee (%)',extra:'Apps and store subscriptions',unitExtra:'Per-order app / transaction charge (flat)'},
  {id:'daraz',name:'Daraz',cost:'Product cost',delivery:'Marketplace fulfilment / shipping',fee:'Marketplace commission (%)',extra:'Seller service charges',unitExtra:'Marketplace service charge per retained sale'},
  {id:'amazon',name:'Amazon (FBA / FBM)',cost:'Product cost',delivery:'FBA / FBM fulfilment and shipping',fee:'Referral fee (%)',extra:'Storage and seller subscriptions',unitExtra:'Additional FBA / FBM charge per retained sale'},
  {id:'dropshipping',name:'Dropshipping',cost:'Supplier cost',delivery:'Supplier shipping',fee:'Platform fee (%)',extra:'Supplier tools and subscriptions',unitExtra:'Supplier processing charge per retained sale'},
  {id:'cod',name:'Cash on Delivery',cost:'Product cost',delivery:'Outbound delivery',fee:'COD fee (%)',extra:'Courier account charges',unitExtra:'Flat COD collection charge per successful delivery'},
  {id:'website',name:'Own Website',cost:'Product cost',delivery:'Shipping',fee:'Platform fee (%)',extra:'Hosting and store tools',unitExtra:'Flat gateway charge per retained order'},
  {id:'wholesale',name:'Wholesale',cost:'Bulk product cost per unit',delivery:'Freight per unit',fee:'Sales commission (%)',extra:'Warehouse and account charges',unitExtra:'Bulk handling charge per retained unit'},
] as const;
export type BusinessId=typeof BUSINESS_TYPES[number]['id'];
export type SellingId=typeof SELLING_MODELS[number]['id'];
export type VisibilityKey=BusinessId|SellingId;
export const VISIBILITY_KEYS: VisibilityKey[]=[...BUSINESS_TYPES.map(x=>x.id),...SELLING_MODELS.map(x=>x.id)];
export function isVisibilityKey(value:unknown):value is VisibilityKey{return typeof value==='string'&&VISIBILITY_KEYS.some(k=>k===value);}
export function readProfitVisibility(page:unknown):{master:boolean;enabled:VisibilityKey[];publicBusinesses:BusinessId[];publicModels:SellingId[]} {
  const doc=page&&typeof page==='object'?page as Record<string,unknown>:{};
  const flags=doc.calculatorModes&&typeof doc.calculatorModes==='object'?doc.calculatorModes as Record<string,unknown>:{};
  const enabled=VISIBILITY_KEYS.filter(k=>Object.hasOwn(flags,k)&&flags[k]===true);
  const master=doc.visible===true;
  const publicModels=master&&enabled.includes('ecommerce')?SELLING_MODELS.filter(m=>enabled.includes(m.id)).map(m=>m.id):[];
  const publicBusinesses=master?BUSINESS_TYPES.filter(b=>enabled.includes(b.id)&&(b.id!=='ecommerce'||publicModels.length>0)).map(b=>b.id):[];
  return {master,enabled,publicBusinesses,publicModels};
}
export type Field={key:string;label:string;kind:'money'|'count'|'percent'|'decimal';required?:boolean;hint?:string};
const field=(key:string,label:string,kind:Field['kind']='money',required=false,hint?:string):Field=>({key,label,kind,required,hint});
const m=(key:string,label:string,required=false,hint?:string)=>field(key,label,'money',required,hint);
const q=(key:string,label:string,required=false)=>field(key,label,'count',required);
const pct=(key:string,label:string,hint?:string)=>field(key,label,'percent',false,hint);
const target=pct('target','Target net margin (%)','Optional; enter less than 100%.');
const tax=m('tax','Estimated tax expense for period');
const goal=m('goal','Target net profit for period');
export function fieldsFor(b:BusinessId,s:SellingId):Field[]{
  const model=SELLING_MODELS.find(x=>x.id===s)??SELLING_MODELS[0];
  switch(b){
    case 'ecommerce':return [m('price','Selling price per dispatched unit',true),q('units','Units dispatched',true),m('cost',model.cost,true),m('packaging','Packaging per dispatched unit'),m('shipping',model.delivery+' per dispatched unit'),pct('returns','Returns / RTO / refunds (%)','Assumes returned stock is recoverable; enter loss or damage in return cost.'),m('returnCost','Additional cost per returned unit'),pct('fee',model.fee),pct('payment','Payment processing fee (%)'),m('extraUnit',model.unitExtra),m('ads','Advertising spend'),m('fixed',model.extra+' and other fixed expenses'),tax,target,goal];
    case 'general':return [m('revenue','Total sales revenue',true),m('cogs','Cost of goods sold',true),m('salary','Employee salaries'),m('rent','Rent'),m('utilities','Utilities'),m('ads','Marketing'),m('fixed','Other operating expenses'),tax,target,goal];
    case 'service':return [m('revenue','Total project / client revenue',true),q('clients','Number of paying clients',true),field('hours','Billable hours','decimal'),m('delivery','Direct employee / contractor cost',true),m('outsourcing','Outsourcing expenses'),m('software','Software subscriptions'),m('ads','Marketing'),m('fixed','Other operating expenses'),tax,target,goal];
    case 'manufacturing':return [q('produced','Units produced before wastage',true),pct('waste','Production wastage (%)'),q('units','Saleable units sold',true),m('price','Selling price per unit',true),m('materials','Raw material cost',true),m('labour','Production labour'),m('machinery','Machinery and production overhead'),m('fixed','Other period expenses'),tax,target,goal];
    case 'food':return [m('price','Average menu price per item',true),q('units','Items sold',true),m('cost','Ingredient cost per item',true),pct('waste','Ingredient wastage (%)','Additional ingredient cost as a share of base ingredient cost.'),m('packaging','Packaging per item'),pct('fee','Effective delivery commission (%)','Enter weighted average across all sales.'),m('salary','Staff salaries'),m('rent','Rent and utilities'),m('fixed','Other expenses'),tax,target,goal];
    case 'trade':return [m('foreign','Foreign-currency purchase price per unit',true),field('exchange','Local currency per foreign currency unit','decimal',true),q('imported','Units imported',true),q('units','Imported units sold',true),m('price','Local selling price per unit',true),m('freight','Freight and insurance in local currency'),pct('duty','Customs duty (%)','Applied to purchase value plus freight; enter other taxes in clearing charges.'),m('clearing','Clearing and nonrecoverable import taxes'),m('transport','Local transportation'),m('fixed','Other operating expenses'),tax,target,goal];
    case 'saas':return [m('price','Monthly subscription price',true),q('units','Average active paying subscribers',true),q('newCustomers','New customers acquired this month'),pct('churn','Monthly customer churn (%)'),m('acquisition','Monthly acquisition spend'),m('cost','Monthly direct cost per subscriber'),pct('fee','Payment fee (%)'),m('hosting','Shared hosting expenses'),m('development','Development expenses'),m('fixed','Other monthly expenses'),tax,target,goal];
    case 'digital':return [m('price','Digital product price',true),q('units','Orders placed',true),pct('returns','Refund rate (%)'),pct('fee','Platform / payment fees (%)'),pct('affiliate','Effective affiliate commission (%)'),m('cost','Direct cost per order'),m('creation','Creation cost allocated to period'),m('ads','Advertising spend'),m('fixed','Other fixed expenses'),tax,target,goal];
  }
}
export const maxFor=(f:Field)=>f.kind==='percent'?100:f.kind==='count'?1_000_000:10_000_000;
export const stepFor=(f:Field)=>f.kind==='count'?'1':f.kind==='decimal'?'0.0001':'0.01';
export type Metric={label:string;value:number|null;format:'money'|'percent'|'number'|'units'|'months'|'ratio'};
export type SuiteResult={ok:true;revenue:number;costs:number;profit:number;gross:number;operating:number;margin:number|null;metrics:Metric[]}|{ok:false;error:string};
const round=(x:number)=>Math.round((x+Number.EPSILON)*100)/100;
export function calculateSuite(b:BusinessId,s:SellingId,raw:Record<string,string>):SuiteResult {
  const values:Record<string,number>={};
  const fail=(error:string):SuiteResult=>({ok:false,error});
  for(const f of fieldsFor(b,s)){
    const input=(raw[f.key]??'').trim();
    if(!input&&f.required)return fail('Enter '+f.label.toLowerCase()+'.');
    const pattern=f.kind==='count'?/^\d+$/:f.kind==='decimal'?/^\d+(?:\.\d{1,4})?$/:/^\d+(?:\.\d{1,2})?$/;
    if(input&&!pattern.test(input))return fail('Enter a valid non-negative value for '+f.label.toLowerCase()+'.');
    const n=input?Number(input):0;
    if(!Number.isFinite(n)||n<0||n>maxFor(f)||(f.key==='target'&&n>=100))return fail(f.label+' is outside the supported range.');
    values[f.key]=n;
  }
  const v=(k:string)=>values[k]??0, sum=(...keys:string[])=>keys.reduce((a,k)=>a+v(k),0), rate=(k:string)=>v(k)/100;
  let revenue=0,direct=0,overhead=0,unitContribution:number|null=null,priceFactor=1,unitVariable=0,volume=0,unitPrice=0;
  const metrics:Metric[]=[];
  const add=(label:string,value:number|null,format:Metric['format']='money')=>metrics.push({label,value:value===null?null:round(value),format});
  const div=(a:number,b:number)=>b>0?a/b:null;
  const units=v('units'),price=v('price');
  switch(b){
    case 'ecommerce':{
      const kept=1-rate('returns'), fee=rate('fee')+rate('payment');if(fee>1)return fail('Combined fees cannot exceed 100%.');
      revenue=price*units*kept;unitVariable=(v('cost')+v('extraUnit'))*kept+sum('packaging','shipping')+v('returnCost')*rate('returns');priceFactor=kept*(1-fee);
      direct=unitVariable*units+revenue*fee;overhead=sum('ads','fixed');volume=units;unitPrice=price;unitContribution=price*priceFactor-unitVariable;
      add('Expected retained sales',units*kept,'number');add('Expected returned units',units*(1-kept),'number');add('ROAS (net sales / ad spend)',div(revenue,v('ads')),'ratio');
      // Contribution before advertising divided into net revenue; fixed overhead excluded.
      add('Break-even ROAS before fixed expenses',unitContribution>0?price*kept/unitContribution:null,'ratio');break;}
    case 'general':revenue=v('revenue');direct=v('cogs');overhead=sum('salary','rent','utilities','ads','fixed');break;
    case 'service':revenue=v('revenue');direct=sum('delivery','outsourcing');overhead=sum('software','ads','fixed');break;
    case 'manufacturing':{
      const good=Math.floor(v('produced')*(10000-Math.round(v('waste')*100))/10000);if(units>good)return fail('Units sold cannot exceed saleable production.');
      const batch=sum('materials','labour','machinery');if(good===0&&batch>0)return fail('No saleable units: enter usable production to allocate batch costs.');
      unitVariable=good?batch/good:0;revenue=units*price;direct=unitVariable*units;overhead=v('fixed');volume=units;unitPrice=price;unitContribution=price-unitVariable;
      add('Saleable units produced',good,'units');add('Production cost per saleable unit',good?unitVariable:null);add('Unsold inventory at production cost',unitVariable*(good-units));break;}
    case 'food':unitVariable=v('cost')*(1+rate('waste'))+v('packaging');priceFactor=1-rate('fee');revenue=price*units;direct=units*unitVariable+revenue*rate('fee');overhead=sum('salary','rent','fixed');volume=units;unitPrice=price;unitContribution=price*priceFactor-unitVariable;add('Food cost percentage',div(v('cost')*(1+rate('waste'))*100,price),'percent');break;
    case 'trade':{
      if(v('exchange')<=0||v('imported')<=0)return fail('Exchange rate and imported quantity must be greater than zero.');if(units>v('imported'))return fail('Units sold cannot exceed units imported.');
      const purchase=v('foreign')*v('exchange')*v('imported'),duty=(purchase+v('freight'))*rate('duty'),landed=purchase+v('freight')+duty+sum('clearing','transport');
      unitVariable=landed/v('imported');revenue=units*price;direct=units*unitVariable;overhead=v('fixed');volume=units;unitPrice=price;unitContribution=price-unitVariable;add('Total landed inventory cost',landed);add('Customs duty estimate',duty);add('Landed cost per unit',unitVariable);add('Unsold inventory at landed cost',landed-direct);break;}
    case 'saas':{
      priceFactor=1-rate('fee');unitVariable=v('cost');revenue=price*units;direct=units*unitVariable+revenue*rate('fee');overhead=sum('acquisition','hosting','development','fixed');volume=units;unitPrice=price;unitContribution=price*priceFactor-unitVariable;
      const cac=div(v('acquisition'),v('newCustomers'));add('MRR',revenue);add('ARR run rate',revenue*12);add('CAC',cac);add('Estimated contribution LTV',unitContribution>0?div(unitContribution,rate('churn')):null);add('CAC payback',cac!==null&&unitContribution>0?cac/unitContribution:null,'months');break;}
    case 'digital':{
      const kept=1-rate('returns'),fee=rate('fee')+rate('affiliate');if(fee>1)return fail('Combined fees cannot exceed 100%.');priceFactor=kept*(1-fee);unitVariable=v('cost');revenue=price*units*kept;direct=units*unitVariable+revenue*fee;overhead=sum('creation','ads','fixed');volume=units;unitPrice=price;unitContribution=price*priceFactor-unitVariable;add('Expected retained orders',units*kept,'number');break;}
  }
  revenue=round(revenue);direct=round(direct);overhead=round(overhead);const gross=round(revenue-direct),operating=round(gross-overhead),costs=round(direct+overhead+v('tax')),profit=round(revenue-costs);
  add('Gross profit',gross);add('Operating profit',operating);add('Direct costs',direct);add('Operating expenses',overhead);add('Estimated tax',v('tax'));add('Net profit margin',div(profit*100,revenue),'percent');
  if(b==='ecommerce'){add('Net profit per dispatched unit',div(profit,units));add('Net profit per retained unit',div(profit,units*(1-rate('returns'))));}
  if(b==='service'){add('Profit per paying client',div(profit,v('clients')));add('Profit per billable hour',div(profit,v('hours')));}
  if(unitContribution!==null){
    add('Contribution per unit / order',unitContribution);add('Break-even units (entered tax included)',unitContribution>0?Math.ceil((overhead+v('tax'))/unitContribution):null,'units');
    if(raw.goal?.trim())add('Units for target net profit',unitContribution>0?Math.ceil((overhead+v('tax')+v('goal'))/unitContribution):null,'units');
    add('Product markup before percentage fees',unitVariable>0?(unitPrice-unitVariable)/unitVariable*100:null,'percent');
    // Net profit target accounts for net retained sales, not gross dispatched sales.
    const retained=(b==='ecommerce'||b==='digital')?1-rate('returns'):1,denominator=priceFactor-rate('target')*retained;
    if(raw.target?.trim())add('Minimum unit price for target margin',volume>0&&denominator>0?Math.ceil((unitVariable+(overhead+v('tax'))/volume)/denominator*100)/100:null);
  }else {if(raw.target?.trim())add('Revenue for target margin (costs held constant)',Math.ceil(costs/(1-rate('target'))*100)/100);if(raw.goal?.trim())add('Revenue for target profit (costs held constant)',costs+v('goal'));}
  if(![revenue,costs,profit,gross,operating,...metrics.flatMap(x=>x.value===null?[]:[x.value])].every(x=>Number.isFinite(x)&&Math.abs(x)<=Number.MAX_SAFE_INTEGER/100))return fail('Calculation exceeds supported precision. Reduce the input amounts.');
  return {ok:true,revenue,costs,profit,gross,operating,margin:div(profit*100,revenue),metrics};
}
