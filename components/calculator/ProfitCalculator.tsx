'use client';
import { useState } from 'react';
import { calculateProfit, CURRENCIES, emptyProfitInput, PROFIT_FIELDS, type ProfitCurrency, type ProfitInput } from '@/lib/profit-calculator';
import styles from './profit-calculator.module.css';

export function ProfitCalculator() {
  const [values,setValues] = useState<ProfitInput>({...emptyProfitInput});
  const [currency,setCurrency] = useState<ProfitCurrency>('PKR');
  const result = calculateProfit(values);
  const money = (n:number) => new Intl.NumberFormat('en-US',{style:'currency',currency,currencyDisplay:'code',maximumFractionDigits:2}).format(n);
  const percent = (n:number|null) => n===null?'—':`${n.toFixed(2)}%`;
  const integer = (n:number) => new Intl.NumberFormat('en-US').format(n);
  return <div className={styles.layout}>
    <section className={styles.inputs} aria-labelledby="profit-inputs">
      <div className={styles.top}><div><p className={styles.kicker}>01 / Your numbers</p><h2 id="profit-inputs">Sales & costs</h2></div><button type="button" className={styles.reset} onClick={()=>setValues({...emptyProfitInput})}>Reset</button></div>
      <label className={styles.field}>Currency<select value={currency} onChange={e=>setCurrency(e.target.value as ProfitCurrency)}>{CURRENCIES.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
      <div className={styles.fields}>{PROFIT_FIELDS.map(f=><label key={f.key} className={styles.field}>{f.label}{'required' in f && f.required?' *':''}<input type="number" inputMode={f.key==='units'?'numeric':'decimal'} min={0} max={f.max} step={f.step} value={values[f.key]} onChange={e=>setValues(old=>({...old,[f.key]:e.target.value}))} placeholder="0" /></label>)}</div>
      <p className={styles.note}>* Required. Optional fields default to zero. Enter costs in the selected currency; changing currency does not convert values.</p>
    </section>
    <section className={styles.results} aria-labelledby="profit-results">
      <p className={styles.kicker}>02 / Your estimate</p><h2 id="profit-results">Monthly profit</h2>
      <div aria-live="polite" aria-atomic="true" className={styles.summary}>
        {result.ok?<><p className={styles.big} data-loss={result.profit<0}>{money(result.profit)}</p><p>{result.profit<0?'Estimated loss':result.profit===0?'Break-even at entered volume':'Estimated profit'} after entered costs</p></>:<><p className={styles.big}>—</p><p>{result.error}</p></>}
      </div>
      <dl className={styles.metrics}>
        {[
          ['Revenue',result.ok?money(result.revenue):'—'],
          ['Variable costs',result.ok?money(result.variableCost):'—'],
          ['Fixed expenses',result.ok?money(result.fixedCost):'—'],
          ['Total costs',result.ok?money(result.totalCost):'—'],
          ['Fee per unit',result.ok?money(result.feePerUnit):'—'],
          ['Contribution per unit',result.ok?money(result.contributionPerUnit):'—'],
          ['Net profit margin',result.ok?percent(result.margin):'—'],
          ['Product markup (before other costs)',result.ok?percent(result.markup):'—'],
          ['Break-even units / month',result.ok?(result.breakEven===null?'Not achievable':integer(result.breakEven)):'—'],
        ].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <p className={styles.disclaimer}>Planning estimate only. Assumes a constant unit price and cost. Tax, refunds, discounts, and advertising are excluded unless included in your inputs. The calculator itself does not save or submit your inputs.</p>
    </section>
  </div>;
}
