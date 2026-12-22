"use client";
import { SiteText } from "@/components/edit/SiteText";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize2, X } from "@/components/icons/FilledIcons";
import s from "@/app/activities/activities.module.css";

type Photo = { id: string; src: string; caption: string };
export function ActivityGallery({ photos, title }: { photos: Photo[]; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [index, setIndex] = useState(0);
  const current = photos[index];
  const move = (step: number) => setIndex(i => (i + step + photos.length) % photos.length);
  if (!photos.length) return null;
  return <>
    <ul className={s.gallery}>{photos.map((p,i) => <li key={p.id}><figure><button type="button" className={s.photoButton} aria-label={`Enlarge photo ${i + 1}${p.caption ? `: ${p.caption}` : ""}`} onClick={e => { opener.current = e.currentTarget; setIndex(i); dialog.current?.showModal(); }}><img src={p.src} alt={p.caption || `${title} — photo ${i+1}`} loading="lazy" decoding="async" /><span className={s.zoom}><Maximize2 size={19} aria-hidden="true" /></span></button>{p.caption && <figcaption>{p.caption}</figcaption>}</figure></li>)}</ul>
    <dialog ref={dialog} className={s.lightbox} aria-label="Activity photo viewer" onClose={() => opener.current?.focus()} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }} onKeyDown={e => { if (e.key === "ArrowLeft") {e.preventDefault();move(-1);} if (e.key === "ArrowRight") {e.preventDefault();move(1);} }}>
      <div className={s.viewer}><div className={s.viewerTop}><p aria-live="polite"><SiteText name="copy_activities_activity_gallery_photo" />{" "}{index+1} {" "}<SiteText name="copy_activities_activity_gallery_of" />{" "}{photos.length}</p><button type="button" autoFocus aria-label="Close photo viewer" onClick={() => dialog.current?.close()}><X size={23} aria-hidden="true" /></button></div>{current && <figure><img decoding="async" loading="lazy" src={current.src} alt={current.caption || `${title} — photo ${index+1}`} />{current.caption && <figcaption>{current.caption}</figcaption>}</figure>}{photos.length > 1 && <div className={s.viewerControls}><button type="button" onClick={() => move(-1)} aria-label="Previous photo"><ArrowLeft size={21} aria-hidden="true" /></button><button type="button" onClick={() => move(1)} aria-label="Next photo"><ArrowRight size={21} aria-hidden="true" /></button></div>}</div>
    </dialog>
  </>;
}
