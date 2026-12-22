'use client';

import { useId, useRef, useState } from 'react';
import { WatermarkedImage } from '@/components/media/WatermarkedImage';
import { ArrowUpRight, X } from '@/components/icons/FilledIcons';
import { SiteText } from '@/components/edit/SiteText';

type Props = { image: string; title: string; issuer: string; credentialId: string; logo?: string; verification: {href: string; coursera: boolean} | null };

export function CertificateViewer({ image, title, issuer, credentialId, logo, verification }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useId();
  const [zoom, setZoom] = useState(false);
  function open() { if (dialog.current && !dialog.current.open) dialog.current.showModal(); }
  return <>
    <button ref={trigger} type="button" onClick={open} className="mb-4 block w-full cursor-zoom-in rounded-card bg-page p-2 text-center text-xs font-medium text-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand" aria-haspopup="dialog">
      <WatermarkedImage src={image} alt={`${title} certificate`} logo={logo} kind="certificate" imageClassName="block aspect-[4/3] w-full rounded-card object-contain" />
      <span className="mt-2 inline-block"><SiteText name="copy_about_certification_card_view_full_certificate" /></span>
    </button>
    <dialog ref={dialog} aria-labelledby={heading} onClose={()=>{setZoom(false);trigger.current?.focus();}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}} className="m-auto max-h-[92dvh] w-[calc(100%_-_24px)] max-w-5xl overflow-y-auto overscroll-contain rounded-2xl border border-black/10 bg-white p-0 text-[#242424] shadow-2xl backdrop:bg-black/75">
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-black/10 bg-white px-4 py-4 sm:px-6">
        <div className="min-w-0"><p className="text-xs font-medium uppercase tracking-widest text-[#666]">Certificate preview</p><h2 id={heading} className="mt-1 break-words text-lg font-semibold sm:text-xl">{title}</h2>{issuer&&<p className="mt-1 text-sm text-[#666]">{issuer}</p>}</div>
        <button type="button" autoFocus aria-label="Close certificate preview" onClick={()=>dialog.current?.close()} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-black/10 text-[#242424] hover:bg-black/5 focus-visible:outline focus-visible:outline-2"><X size={20}/></button>
      </div>
      <div className="bg-[#f5f5f5] p-3 sm:p-6">
        <div className="mb-3 flex justify-end"><button type="button" aria-pressed={zoom} onClick={()=>setZoom(v=>!v)} className="rounded-lg border border-black/15 bg-white px-3 py-2 text-xs font-medium hover:bg-black/5">{zoom ? "Fit certificate" : "Zoom to read"}</button></div>
        <div className={zoom ? "overflow-auto" : ""}><div className={zoom ? "min-w-[900px]" : ""}><WatermarkedImage src={image} alt={`${title} full certificate`} logo={logo} kind="certificate" loading="lazy" imageClassName={zoom ? "mx-auto block w-full object-contain" : "mx-auto block max-h-[65dvh] w-full object-contain"} /></div></div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 px-4 py-4 sm:px-6">
        <div className="min-w-0 text-sm text-[#666]">{credentialId && <p className="break-all">Credential ID: <strong className="font-medium text-[#242424]">{credentialId}</strong></p>}{!verification&&<p>Verification link not provided.</p>}</div>
        {verification&&<a href={verification.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-[#171717] hover:bg-brand-dark hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{verification.coursera?'Verify on Coursera':'Verify credential'}<ArrowUpRight size={17} aria-hidden="true"/></a>}
      </div>
    </dialog>
  </>;
}
