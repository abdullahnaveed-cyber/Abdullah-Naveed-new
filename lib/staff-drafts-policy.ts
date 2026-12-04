import {isCalendarDate} from './admin-dates';
import {slugify} from './slug';
export function draftProposal(form:FormData){const read=(key:string,max:number)=>{const v=form.get(key);return typeof v==='string'&&v.trim()&&v.trim().length<=max?v.trim():null;};const title=read('title',140),description=read('description',300),category=read('category',40),date=read('date',10),content=read('content',20000);if(!title||!description||!category||!date||!content||!isCalendarDate(date))return null;const slug=slugify(title).slice(0,70).replace(/-+$/,'');if(!slug||!/^[a-z0-9-]+$/.test(slug))return null;return {title,description,category,date,content,slug,published:false};}
export const validProposalId=(id:unknown):id is string=>typeof id==='string'&&/^[A-Za-z0-9]{20}$/.test(id);
