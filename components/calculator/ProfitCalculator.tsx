'use client';
import { useState } from 'react';
import { CURRENCIES, type ProfitCurrency } from '@/lib/profit-calculator';
import { BUSINESS_TYPES, SELLING_MODELS, calculateSuite, fieldsFor, maxFor, stepFor, type BusinessId, type SellingId, type Metric } from '@/lib/profit-suite';
import { reportCsv, reportPdf, type ReportRow } from '@/lib/profit-report';
import styles from './profit-calculator.module.css';
const allBusinesses=BUSINESS_TYPES.map(x=>x.id),allModels=SELLING_MODELS.map(x=>x.id);
export function ProfitCalculator({businesses=allBusinesses,models=allModels}:{businesses?:BusinessId[];models?:SellingId[]}={}) {
  const available=BUSINESS_TYPES.filter(b=>businesses.includes(b.id)&&(b.id!=='ecommerce'||models.length>0));
  const availableModels=SELLING_MODELS.filter(m=>models.includes(m.id));
  const [business,setBusiness]=useState<BusinessId>(available[0]?.id??'general');
  const [model,setModel]=useState<SellingId>(availableModels[0]?.id??'shopify');
  const [currency,setCurrency]=useState<ProfitCurrency>('PKR');
  const [period,setPeriod]=useState('Monthly');
  const [values,setValues]=useState<Record<string,string>>({});
  if(!available.length)return null;
  const b=available.find(x=>x.id===business)??available[0];
  const s=availableModels.find(x=>x.id===model)??availableModels[0]??SELLING_MODELS[0];
  const actualPeriod=b.id==='saas'?'Monthly':period;
  const fields=fieldsFor(b.id,s.id),result=calculateSuite(b.id,s.id,values);
  const money=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency,currencyDisplay:'code',maximumFractionDigits:2}).format(n);
  const num=(n:number)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);
  const fmt=(m:Metric)=>m.value===null?'Not available':m.format==='money'?money(m.value):num(m.value)+({percent:'%',ratio:'x',months:' months',units:' units',number:''} as const)[m.format];
  const disclaimer='Planning estimates only. Enter all costs for the same period. No exchange-rate conversion except the entered import rate. Taxes are estimates, not tax advice. Inputs are not saved or submitted.';
  const modelNote=b.id==='ecommerce'?'Returns are estimated; fees apply to retained sales and delivery costs to dispatched units. Enter nonrefundable fees, discounts and damaged stock costs in applicable expenses.':b.id==='manufacturing'||b.id==='trade'?'Unsold inventory is excluded from cost of sales. Break-even is theoretical at the entered unit cost; compare it with available inventory and capacity.':b.id==='saas'?'MRR is based on average active subscribers. ARR is a run rate, not a forecast. LTV assumes constant contribution and churn.':b.id==='digital'?'Fees apply to retained sales; direct costs apply to all orders.': 'Enter actual or estimated costs for the selected period.';
  const rows:ReportRow[]=result.ok?[
    ['Business',b.name],...(b.id==='ecommerce'?[['Selling model',s.name] as const]:[]),['Period',actualPeriod],['Currency',currency],
    ...fields.map(f=>[f.label,values[f.key]?.trim()||(['target','goal'].includes(f.key)?'Not entered':'0')] as const),['Revenue',money(result.revenue)],['Total costs',money(result.costs)],['Net profit',money(result.profit)],...result.metrics.map(m=>[m.label,fmt(m)] as const),['Assumptions',modelNote],['Notes',disclaimer]
  ]:[];
  function download(kind:'pdf'|'csv'){
    if(!result.ok)return;
    const blob=kind==='pdf'?new Blob([reportPdf(rows).buffer as ArrayBuffer],{type:'application/pdf'}):new Blob([reportCsv(rows)],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`profit-${b.id}.${kind}`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const scale=result.ok?Math.max(1,result.revenue,result.costs,Math.abs(result.profit)):1;
  return <div className={styles.suite}>
    <section className={styles.selector} aria-labelledby="business-type"><p className={styles.kicker}>Business model</p><h2 id="business-type">Choose your business type</h2><div className={styles.typeGrid}>{available.map(x=><button type="button" key={x.id} aria-pressed={x.id===b.id} onClick={()=>{if(x.id!==b.id){setBusiness(x.id);setValues({});}}}><strong>{x.name}</strong><span>{x.description}</span></button>)}</div></section>
    <div className={styles.layout}>
      <section className={styles.inputs} aria-labelledby="profit-inputs">
        <div className={styles.top}><div><p className={styles.kicker}>01 / Your numbers</p><h2 id="profit-inputs">{b.name}</h2></div><button type="button" className={styles.reset} onClick={()=>setValues({})}>Reset</button></div>
        {b.id==='ecommerce'&&<label className={styles.field}>Selling model<select value={s.id} onChange={e=>{setModel(e.target.value as SellingId);setValues({});}}>{availableModels.map(x=><option value={x.id} key={x.id}>{x.name}</option>)}</select></label>}
        <div className={styles.fields}><label className={styles.field}>Currency<select value={currency} onChange={e=>setCurrency(e.target.value as ProfitCurrency)}>{CURRENCIES.map(c=><option key={c}>{c}</option>)}</select></label><label className={styles.field}>Reporting period<select value={actualPeriod} disabled={b.id==='saas'} onChange={e=>{setPeriod(e.target.value);setValues({});}}>{['Daily','Monthly','Yearly'].map(p=><option key={p}>{p}</option>)}</select></label></div>
        <div className={styles.fields}>{fields.map(f=><label key={f.key} className={styles.field}>{f.label}{f.required?' *':''}<input type="number" inputMode={f.kind==='count'?'numeric':'decimal'} min={0} max={maxFor(f)} step={stepFor(f)} value={values[f.key]??''} onChange={e=>setValues(old=>({...old,[f.key]:e.target.value}))} placeholder="0"/>{f.hint&&<small>{f.hint}</small>}</label>)}</div>
        <p className={styles.note}>* Required. Optional fields default to zero. Changing business model, selling model or period resets amounts to avoid mixing assumptions. {modelNote}</p>
      </section>
      <section className={styles.results} aria-labelledby="profit-results">
        <p className={styles.kicker}>02 / Your estimate</p><h2 id="profit-results">{actualPeriod} profit</h2>
        <div aria-live="polite" aria-atomic="true" className={styles.summary}>{result.ok?<><p className={styles.big} data-loss={result.profit<0}>{money(result.profit)}</p><p>{result.profit<0?'Estimated loss':'Estimated net profit'} after entered costs</p></>:<><p className={styles.big}>—</p><p>{result.error}</p></>}</div>
        {result.ok&&<div className={styles.chart} aria-label="Revenue, cost and profit magnitude comparison">{[{name:'Revenue',value:result.revenue},{name:'Expenses',value:result.costs},{name:result.profit<0?'Loss':'Profit',value:result.profit}].map((x,i)=><div key={x.name}><div className={styles.chartLabel}><span>{x.name}</span><strong>{money(x.value)}</strong></div><div className={styles.track}><div data-series={i} data-negative={x.value<0} style={{width:`${Math.abs(x.value)/scale*100}%`}}/></div></div>)}</div>}
        <dl className={styles.metrics}>{(result.ok?[['Revenue',money(result.revenue)],['Total expenses',money(result.costs)],...result.metrics.map(m=>[m.label,fmt(m)])]:[['Revenue','—'],['Total expenses','—'],['Net profit margin','—']]).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <div className={styles.reportActions}><button disabled={!result.ok} type="button" onClick={()=>download('pdf')}>Download PDF</button><button disabled={!result.ok} type="button" onClick={()=>download('csv')}>Export CSV (Excel)</button><button disabled={!result.ok} type="button" onClick={()=>window.print()}>Print report</button></div>
        <p className={styles.disclaimer}>{disclaimer}</p>
      </section>
    </div>
    {result.ok&&<div className={styles.printReport}><h1>Profit Calculator — Business Report</h1><dl>{rows.map(([k,v],i)=><div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>}
  </div>;
}
