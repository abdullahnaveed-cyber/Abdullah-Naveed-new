'use client';
import { useRef, useState, type FormEvent, type ChangeEvent } from 'react';
import { compress } from '@/components/admin/ImageInput';
import { Star } from '@/components/icons/FilledIcons';
// Invalid styling only after interaction (user-invalid), never on first load.
const field = 'mt-2 w-full rounded-xl border border-ink/15 bg-page px-4 py-3 text-sm text-ink outline-none focus:border-brand-dark focus:ring-2 focus:ring-brand/30 [&:user-invalid]:border-red-400';
const labels = ['Very dissatisfied','Dissatisfied','Neutral','Satisfied','Very satisfied'];
export function TestimonialSubmissionForm() {
  const [rating,setRating] = useState(0), [hover,setHover] = useState(0), [busy,setBusy] = useState(false), [error,setError] = useState(''), [sent,setSent] = useState(false);
  const [reference,setReference]=useState('');
  const lock = useRef(false), photoLock = useRef(false);
  const [image,setImage] = useState(''), [photoBusy,setPhotoBusy] = useState(false), [photoError,setPhotoError] = useState('');
  async function choosePhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file || photoLock.current || lock.current) return;
    setPhotoError('');
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setPhotoError('Choose a JPG, PNG or WebP picture up to 10 MB.'); return;
    }
    photoLock.current = true; setPhotoBusy(true);
    try { setImage(await compress(file,512,150_000,false)); }
    catch { setPhotoError('Could not process this picture. Choose another file or continue without a photo.'); }
    finally {photoLock.current=false;setPhotoBusy(false);}
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (lock.current || photoLock.current) return;
    if (!rating) {setError('Please choose a star rating.');return;}
    const data = new FormData(e.currentTarget);
    lock.current=true;setBusy(true);setError('');
    try {
      const response = await fetch('/api/testimonials',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:data.get('name'),email:data.get('email'),role:data.get('role'),audience:data.get('audience'),quote:data.get('quote'),image,photoPrivate: Boolean(image && data.get('photoPrivate')==='on'),rating,videoUrl:data.get('videoUrl'),videoConsent:data.get('videoConsent')==='on',reviewEmail:data.get('reviewEmail')==='on',consent:data.get('consent')==='on',website:data.get('website')})});
      const result = await response.json();
      if (!response.ok || result.status !== 'pending') throw new Error(typeof result.error === 'string' ? result.error : 'Could not submit your feedback.');
      if(typeof result.reference==='string')setReference(result.reference);
      setSent(true);
    } catch (err) {setError(err instanceof Error ? err.message : 'Please try again.');}
    finally {lock.current=false;setBusy(false);}
  }
  if (sent) return <div role="status" className="rounded-card border border-brand/30 bg-card p-7 sm:p-10"><p className="text-xs font-semibold uppercase tracking-widest text-brand-dark">Received · Pending review</p><h2 className="mt-3 text-2xl font-semibold text-ink">Thank you for your feedback.</h2><p className="mt-3 leading-relaxed text-muted">Your testimonial has been submitted. It will only appear on the website if approved.</p><p className="mt-3 break-all text-sm">Save your private reference: {reference||'Contact support'}. <a href="/testimonials/preferences" className="underline">Verify your email or withdraw feedback</a>.</p><a href="/" className="mt-6 inline-flex rounded-full bg-brand px-5 py-3 font-semibold text-ink">Back to homepage</a></div>;
  return <form onSubmit={submit} noValidate className="min-w-0 space-y-6 rounded-card border border-ink/10 bg-card p-5 shadow-sm sm:p-8">
    <div><h2 className="text-xl font-semibold text-ink">Share your feedback</h2><p className="mt-2 text-sm text-muted">Required fields are marked with an asterisk.</p></div>
    <fieldset className="min-w-0"><legend className="text-sm font-semibold text-ink">Your overall rating *</legend><div className="mt-3 flex flex-wrap gap-1" onMouseLeave={()=>setHover(0)}>{labels.map((label,i)=><label key={label} onMouseEnter={()=>setHover(i+1)} className="relative cursor-pointer"><input type="radio" name="rating" value={i+1} checked={rating===i+1} onChange={()=>setRating(i+1)} required className="peer sr-only" aria-label={`${i+1} out of 5 — ${label}`}/><span className="grid h-11 w-11 place-items-center rounded-lg peer-focus-visible:ring-2 peer-focus-visible:ring-brand-dark"><Star size={30} fill={i<(hover||rating)?'currentColor':'none'} className={i<(hover||rating)?'text-brand-dark':'text-muted'} aria-hidden="true"/></span></label>)}</div><p className="mt-2 text-sm text-muted">{rating ? `${rating}/5 — ${labels[rating-1]}` : 'Select your rating'}</p></fieldset>
    <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Your name *<input name="name" autoComplete="name" required minLength={2} maxLength={80} className={field}/></label><label className="text-sm font-semibold">Email (private) *<input name="email" type="email" autoComplete="email" required maxLength={120} className={field}/></label></div>
    <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">I am a *<select required name="audience" defaultValue="" className={field}><option value="" disabled>Select your relationship</option><option value="student">Student</option><option value="client">Client</option></select></label><label className="text-sm font-semibold">Course / role (optional)<input name="role" maxLength={80} className={field}/></label></div>
    <label className="block text-sm font-semibold">Your testimonial *<textarea name="quote" required minLength={10} maxLength={800} rows={5} placeholder="Describe your experience in your own words." className={field}/><span className="mt-1 block text-xs font-normal text-muted">10–800 characters. Do not include private or confidential information.</span></label>
    <div className="rounded-xl border border-ink/10 bg-page p-4 sm:p-5">
      <label htmlFor="testimonial-photo" className="text-sm font-semibold text-ink">Profile picture (optional)</label>
      <p id="testimonial-photo-help" className="mt-1 text-sm leading-relaxed text-muted">Adding a profile picture helps make your testimonial feel more personal and authentic. Thank you!</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        {image ? <img decoding="async" loading="lazy" src={image} alt="Selected profile picture preview" className="h-20 w-20 shrink-0 rounded-full border border-ink/10 object-cover"/> : <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full border border-dashed border-ink/20 text-xs text-muted">No photo</span>}
        <div className="min-w-0 flex-1"><input id="testimonial-photo" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="testimonial-photo-help" onChange={choosePhoto} disabled={photoBusy||busy} className="block w-full text-sm text-ink file:mr-2 file:rounded-full file:border-0 file:bg-brand/15 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-ink"/><p className="mt-2 text-xs text-muted">JPG, PNG or WebP · Up to 10 MB · Automatically resized</p>{image && <button type="button" disabled={photoBusy||busy} onClick={()=>{setImage('');setPhotoError('');}} className="mt-2 text-sm font-medium text-brand-dark underline">Remove picture</button>}</div>
      </div>
      {image && <label className="mt-4 flex items-start gap-3 rounded-lg border border-ink/10 bg-card p-3 text-sm leading-relaxed text-muted"><input type="checkbox" name="photoPrivate" defaultChecked={false} disabled={busy||photoBusy} className="mt-1 h-4 w-4 shrink-0 accent-current"/><span><span className="block font-semibold text-ink">Keep my profile picture private</span>Only the website administrator will be able to see your photo. Your approved testimonial may still be published without it.</span></label>}
      {photoBusy && <p role="status" className="mt-2 text-xs text-muted">Processing picture…</p>}
      {photoError && <p role="alert" className="mt-2 text-sm text-red-700">{photoError}</p>}
    </div>
    <label className="block text-sm font-semibold">Video link (optional)<input name="videoUrl" type="url" maxLength={500} placeholder="Public YouTube or Vimeo link" className={field}/></label><label className="flex gap-3 text-sm"><input type="checkbox" name="videoConsent"/><span>If I supplied a video link, I have permission and agree that the video may be displayed publicly after review.</span></label>
    <div hidden aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <label className="flex items-start gap-3 text-sm leading-relaxed text-muted"><input type="checkbox" name="consent" required className="mt-1 h-4 w-4 shrink-0 accent-current"/><span>I agree that my name, role, rating and feedback may be published after review. My optional photo may be published only if I have not chosen to keep it private. My email will remain private. <a href="/privacy" className="underline">Privacy policy</a>.</span></label>
    <label className="flex items-start gap-3 text-sm leading-relaxed text-muted"><input type="checkbox" name="reviewEmail" className="mt-1 h-4 w-4 shrink-0 accent-current"/><span>Email me once my testimonial has been reviewed (optional). One email about this testimonial only — not a newsletter or marketing subscription.</span></label>
    {error && <p role="alert" className="rounded-lg border border-red-500/30 p-3 text-sm text-red-700">{error}</p>}
    <button type="submit" disabled={busy||photoBusy} className="w-full rounded-full bg-brand px-6 py-3.5 text-sm font-semibold text-ink transition hover:brightness-95 disabled:opacity-50 sm:w-auto">{busy?'Submitting…':'Submit testimonial'}</button>
  </form>;
}
