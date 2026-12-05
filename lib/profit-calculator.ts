// Pure client-safe arithmetic. No persistence or external API calls.
export const PROFIT_FIELDS = [
  { key: 'price', label: 'Selling price per unit', max: 10_000_000, step: '0.01', required: true },
  { key: 'cost', label: 'Product cost per unit', max: 10_000_000, step: '0.01', required: true },
  { key: 'packaging', label: 'Packaging per unit', max: 10_000_000, step: '0.01' },
  { key: 'shipping', label: 'Shipping paid by you per unit', max: 10_000_000, step: '0.01' },
  { key: 'other', label: 'Other variable costs per unit', max: 10_000_000, step: '0.01' },
  { key: 'fee', label: 'Platform / payment fee (%)', max: 100, step: '0.01' },
  { key: 'fixed', label: 'Monthly fixed expenses', max: 10_000_000, step: '0.01' },
  { key: 'units', label: 'Units sold per month', max: 1_000_000, step: '1', required: true },
] as const;
export type ProfitField = typeof PROFIT_FIELDS[number]['key'];
export type ProfitInput = Record<ProfitField,string>;
export const emptyProfitInput: ProfitInput = {price:'',cost:'',packaging:'',shipping:'',other:'',fee:'',fixed:'',units:''};
export const CURRENCIES = ['PKR','USD','AED','GBP','EUR','SAR'] as const;
export type ProfitCurrency = typeof CURRENCIES[number];
export function calculateProfit(input: ProfitInput) {
  const values = {} as Record<ProfitField,number>;
  for (const f of PROFIT_FIELDS) {
    const raw = input[f.key].trim();
    const required = 'required' in f && f.required;
    if (!raw && required) return {ok:false as const, error:`Enter ${f.label.toLowerCase()}.`};
    if (raw && !/^\d+(?:\.\d{1,2})?$/.test(raw)) return {ok:false as const,error:`Enter a valid non-negative value for ${f.label.toLowerCase()}.`};
    const n = raw ? Number(raw) : 0;
    if (!Number.isFinite(n) || n < 0 || n > f.max || (f.key==='units' && !Number.isInteger(n))) return {ok:false as const,error:`${f.label} must be within 0–${f.max.toLocaleString('en-US')}${f.key==='units'?' whole units':''}.`};
    values[f.key] = n;
  }
  const v = values;
  // Work in integer minor units; round each unit's percentage fee to the nearest minor unit.
  const cents = (n:number) => Math.round(n*100);
  const price = cents(v.price), cost = cents(v.cost), fixed = cents(v.fixed);
  const fee = Math.round(price * cents(v.fee) / 10000);
  const variable = cost + cents(v.packaging) + cents(v.shipping) + cents(v.other) + fee;
  const contribution = price - variable;
  const revenue = price * v.units, totalVariable = variable * v.units;
  const profit = revenue - totalVariable - fixed;
  return {ok:true as const, revenue:revenue/100, variableCost:totalVariable/100, fixedCost:fixed/100, totalCost:(totalVariable+fixed)/100,
    feePerUnit:fee/100, contributionPerUnit:contribution/100, profit:profit/100,
    margin:revenue>0?profit/revenue*100:null, markup:cost>0?(price-cost)/cost*100:null,
    breakEven:fixed===0?0:contribution>0?Math.ceil(fixed/contribution):null};
}
