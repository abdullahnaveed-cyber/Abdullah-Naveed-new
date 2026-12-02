"use client";
import { useState } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight, Play } from "@/components/icons/FilledIcons";
import { testimonialVideo, videoRatio } from "@/lib/testimonial-video";
import styles from "./testimonial-video.module.css";

type Props = { name: string; videoUrl?: string; videoLayout?: string; videoShape?: string; videoPoster?: string; children?: ReactNode };
export default function TestimonialVideo(props: Props) {
  const source = testimonialVideo(props.videoUrl);
  if (!source) return null;
  return <Player key={source.href} {...props} source={source} />;
}
function Player({ name, videoLayout, videoShape, videoPoster, children, source }: Props & { source: NonNullable<ReturnType<typeof testimonialVideo>> }) {
  const [active, setActive] = useState(false);
  const [measured, setMeasured] = useState<number>();
  const [failed, setFailed] = useState(false);
  const ratio = videoRatio(videoLayout, videoShape, source.ratio, measured);
  const embed = source.kind === "youtube" || source.kind === "vimeo";
  const link = <a className={styles.external} href={source.href} target="_blank" rel="noopener noreferrer">{children ?? "Open video"} <ArrowUpRight size={13} aria-hidden="true" /></a>;
  if (source.kind === "link") return <div className={styles.root}>{link}</div>;
  return <div className={styles.root}>
    <div className={styles.frame} style={{ aspectRatio: ratio, maxWidth: `${480 * ratio}px` }}>
      {!active ? <button type="button" className={styles.trigger} onClick={() => setActive(true)} aria-label={`Play video testimonial from ${name}`}>
        {videoPoster && <img src={videoPoster} alt="" className={styles.poster} loading="lazy" decoding="async" />}
        <span className={styles.play}><Play size={21} aria-hidden="true" /></span>
        <span className={styles.label}>Video testimonial</span>
      </button> : failed ? <div role="status" className={styles.failure}>Video could not be played here. Open the original link below.</div> : embed ? <iframe className={styles.media} src={`${source.src}${source.src.includes("?") ? "&" : "?"}autoplay=1`} title={`Video testimonial from ${name}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> : <video className={styles.media} src={source.src} poster={videoPoster || undefined} controls playsInline autoPlay preload="metadata" aria-label={`Video testimonial from ${name}`} onLoadedMetadata={e => { const {videoWidth, videoHeight} = e.currentTarget; if (videoWidth > 0 && videoHeight > 0) setMeasured(videoWidth / videoHeight); }} onError={() => setFailed(true)} />}
    </div>
    {!active && embed && <p className={styles.note}>Play loads {source.kind === "youtube" ? "YouTube" : "Vimeo"} content.</p>}
    <div className={styles.actions}>{link}{active && <button type="button" className={styles.close} onClick={() => { setActive(false); setFailed(false); }}>Close player</button>}</div>
  </div>;
}
