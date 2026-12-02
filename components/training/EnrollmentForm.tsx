'use client';
import { SiteText } from '@/components/edit/SiteText';

import { useId, useRef, useState, type FormEvent } from 'react';
import { Honeypot } from '@/components/forms/Honeypot';
import { send } from '@/components/forms/send';

type CourseOption = {slug:string;title:string};
const field = 'w-full min-w-0 rounded-card border border-line bg-white px-4 py-3 text-base text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dark';
export function EnrollmentForm({courses,initialCourse=''}:{courses:CourseOption[];initialCourse?:string}) {
 const id=useId();
 const [slug,setSlug]=useState(courses.some(c=>c.slug===initialCourse)?initialCourse:'');
 const [sending,setSending]=useState(false),[error,setError]=useState(''),[receipt,setReceipt]=useState('');
 const locked=useRef(false);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(locked.current)return;
  const course=courses.find(c=>c.slug===slug);if(!course){setError('Please select a course.');return;}
  const data=new FormData(e.currentTarget);locked.current=true;setSending(true);setError('');
  try{await send({source:'course',intent:'enrollment',courseSlug:course.slug,name:String(data.get('name')??''),email:String(data.get('email')??''),phone:String(data.get('phone')??''),message:String(data.get('message')??''),website:String(data.get('website')??'')});setReceipt(course.title);}
  catch(err){setError(err instanceof Error?err.message:'Unable to submit your request. Please try again.');}
  finally{locked.current=false;setSending(false);}
 }
 if(receipt)return <div role="status" className="space-y-3 rounded-card bg-page p-5"><h3 className="text-xl font-semibold"><SiteText name="copy_training_enrollment_success"/></h3><p className="text-muted">Thank you for your interest in {receipt}. We will contact you with admission details and next steps. Your admission is not confirmed yet.</p></div>;
 if(!courses.length)return <div className="space-y-3 rounded-card bg-page p-5"><h3 className="font-semibold"><SiteText name="copy_training_enrollment_closed"/></h3><p className="text-sm text-muted"><SiteText name="copy_training_enrollment_closed_help"/></p><a href="/contact?topic=training#message" className="font-medium underline underline-offset-4"><SiteText name="copy_training_enrollment_contact"/></a></div>;
 return <form onSubmit={submit} className="relative grid min-w-0 gap-4" aria-busy={sending}>
  <Honeypot/>
  <label htmlFor={id+'-course'} className="grid min-w-0 gap-1.5 text-sm font-medium"><SiteText name="copy_training_enrollment_choose"/> *<select id={id+'-course'} name="course" className={field} value={slug} onChange={e=>setSlug(e.target.value)} disabled={sending} required><option value=""><SiteText name="copy_training_enrollment_placeholder"/></option>{courses.map(c=><option key={c.slug} value={c.slug}>{c.title}</option>)}</select></label>
  <label htmlFor={id+'-name'} className="grid min-w-0 gap-1.5 text-sm font-medium"><SiteText name="copy_training_enrollment_name"/> *<input id={id+'-name'} name="name" className={field} autoComplete="name" minLength={2} maxLength={80} required/></label>
  <div className="grid min-w-0 gap-4 sm:grid-cols-2"><label htmlFor={id+'-email'} className="grid min-w-0 gap-1.5 text-sm font-medium"><SiteText name="copy_training_enrollment_email"/> *<input id={id+'-email'} name="email" type="email" className={field} autoComplete="email" maxLength={120} required/></label><label htmlFor={id+'-phone'} className="grid min-w-0 gap-1.5 text-sm font-medium"><SiteText name="copy_training_enrollment_phone"/> *<input id={id+'-phone'} name="phone" type="tel" className={field} autoComplete="tel" maxLength={32} placeholder="03XX XXXXXXX" required/></label></div>
  <label htmlFor={id+'-message'} className="grid min-w-0 gap-1.5 text-sm font-medium"><SiteText name="copy_training_enrollment_notes"/><textarea id={id+'-message'} name="message" className={field} rows={3} maxLength={1000}/></label>
  <p className="text-xs leading-relaxed text-muted">Your details will be used to contact you about admission. <a href="/privacy" className="underline underline-offset-2">Privacy policy</a>.</p>
  {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
  <button type="submit" disabled={sending} className="min-h-12 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-ink hover:bg-brand-dark hover:text-white disabled:opacity-60">{sending?'Submitting…':<SiteText name="copy_training_enrollment_submit"/>}</button>
 </form>;
}
