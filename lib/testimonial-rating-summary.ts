import {testimonialStatus} from './testimonial-visibility';
export function savedRating(value:unknown):number|null {return (typeof value==='number'||typeof value==='string')&&/^[1-5]$/.test(String(value))?Number(value):null;}
export function testimonialRatingSummary(records:Record<string,unknown>[]){const ratings=records.filter(r=>testimonialStatus(r)==='visible').map(r=>savedRating(r.rating)).filter((n):n is number=>n!==null);return {count:ratings.length,average:ratings.length?ratings.reduce((a,b)=>a+b,0)/ratings.length:null};}
