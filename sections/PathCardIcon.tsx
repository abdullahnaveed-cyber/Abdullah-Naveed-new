'use client';

import { useEffect, useRef, useState } from 'react';
import { SmartIcon } from '@/components/icons/SmartIcon';
import { useIconTheme } from '@/components/icons/IconStudioProvider';
import styles from './path-card-icon.module.css';

type Props = { title: string; hint: string; cta: string };
function InlineFallback({ cta }: { cta: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" focusable="false">
    {cta === 'path-training' ? <><path d="m2 10 10-5 10 5-10 5-10-5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5M22 10v6"/></> : cta === 'path-hire' ? <><rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18M10 13v2h4v-2"/></> : <><path d="M3 20h18M5 16l5-5 4 4 7-9M15 6h6v6"/></>}
  </svg>;
}
export function PathCardIcon({ title, hint, cta }: Props) {
  const theme = useIconTheme();
  const artwork = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    let attempts = 0;
    setReady(false);
    function check() {
      if (stopped) return;
      const root = artwork.current;
      // External SVG use elements can exist before their geometry has loaded.
      const glyph = root?.querySelector('svg use') ?? root?.querySelector('svg:not([width="0"])');
      let visible = false;
      if (typeof SVGGraphicsElement !== 'undefined' && glyph instanceof SVGGraphicsElement) {
        try { const bounds = glyph.getBBox(); visible = bounds.width > 0 && bounds.height > 0; } catch { /* retain fallback */ }
      }
      if (visible) setReady(true);
      else if (++attempts < 20) timer = setTimeout(check, 100);
    }
    timer = setTimeout(check, 0);
    return () => { stopped = true; if (timer !== undefined) clearTimeout(timer); };
  }, [title, hint, cta, theme]);
  return <span data-icon-badge="true" className={`grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand/10 transition-colors group-hover:bg-brand-dark group-focus-visible:bg-brand-dark ${styles.badge}`} aria-hidden="true">
    {!ready && <span className="col-start-1 row-start-1 grid place-items-center"><InlineFallback cta={cta}/></span>}
    <span ref={artwork} className={`col-start-1 row-start-1 grid place-items-center ${ready ? 'opacity-100' : 'opacity-0'}`}><SmartIcon title={title} secondary={hint} context="path" size={22}/></span>
  </span>;
}
