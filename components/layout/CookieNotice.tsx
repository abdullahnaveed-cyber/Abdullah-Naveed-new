"use client";
import { useEffect, useRef, useState } from 'react';
import { CONSENT_KEY, readPreferences, type Preferences } from '@/lib/tracking-consent';

const essentialOnly: Preferences = { analytics: false, marketing: false };
// The full preference panel opens only after the visitor requests it.
// Keeping the old prop optional preserves compatibility with existing layouts.
export function CookieNotice(_props: { trackingOn?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const [preferences, setPreferences] = useState<Preferences>(essentialOnly);
  const [error, setError] = useState('');
  useEffect(() => {
    const show = () => {
      const el = dialog.current;
      if (!el || el.open) return;
      trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setPreferences(readPreferences() ?? essentialOnly);
      setError('');
      el.showModal();
    };
    window.addEventListener('open-cookie-preferences', show);
    return () => window.removeEventListener('open-cookie-preferences', show);
  }, []);
  function close() { dialog.current?.close(); }
  function save(p: Preferences) {
    const old = readPreferences();
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(p)); }
    catch { setError('Your browser could not save these preferences. Please check your storage settings.'); return; }
    setPreferences(p);
    close();
    if (old && (old.analytics !== p.analytics || old.marketing !== p.marketing)) {
      const w = window as unknown as { clarity?: (...a: unknown[]) => void; gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
      try {
        w.clarity?.('consentv2', { analytics_Storage: p.analytics ? 'granted' : 'denied', ad_Storage: p.marketing ? 'granted' : 'denied' });
        w.gtag?.('consent', 'update', { analytics_storage: p.analytics ? 'granted' : 'denied', ad_storage: p.marketing ? 'granted' : 'denied', ad_user_data: p.marketing ? 'granted' : 'denied', ad_personalization: p.marketing ? 'granted' : 'denied' });
        if (!p.marketing) w.fbq?.('consent', 'revoke');
      } finally { window.location.reload(); }
      return;
    }
    window.dispatchEvent(new Event('consent-change'));
  }
  return <dialog ref={dialog} id="cookie-preferences-dialog" aria-labelledby="cookie-preferences-title" onClose={() => trigger.current?.focus()} className="m-auto max-h-[85dvh] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-card border border-line bg-white p-5 text-ink shadow-xl backdrop:bg-black/40 sm:p-6">
    <div className="flex items-start justify-between gap-3">
      <div><h2 id="cookie-preferences-title" className="text-xl font-semibold">Cookie preferences</h2><p className="mt-2 text-sm leading-relaxed text-muted">Choose how this website uses optional analytics and advertising technologies. Essential site features remain available.</p></div>
      <button type="button" autoFocus aria-label="Close cookie preferences" onClick={close} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-xl">×</button>
    </div>
    <div className="mt-5 space-y-3">
      <div className="flex justify-between gap-3 border-b border-line pb-3 text-sm"><div><strong>Essential</strong><p className="text-muted">Required site functionality</p></div><span className="shrink-0 text-muted">Always on</span></div>
      {(['analytics','marketing'] as const).map(k => <label key={k} className="flex min-h-11 items-center justify-between gap-3 border-b border-line pb-3 text-sm"><span><strong className="capitalize">{k}</strong><span className="block text-muted">{k === 'analytics' ? 'Traffic measurement and session analytics' : 'Advertising and conversion measurement'}</span></span><input type="checkbox" className="h-5 w-5 shrink-0 accent-[var(--brand)]" checked={preferences[k]} onChange={e => setPreferences(p => ({ ...p, [k]: e.target.checked }))}/></label>)}
    </div>
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    <div className="mt-5 grid gap-2 sm:grid-cols-2">
      <button type="button" onClick={() => save({ analytics: true, marketing: true })} className="min-h-11 rounded-full border border-line px-4 py-2 text-sm font-semibold">Accept all</button>
      <button type="button" onClick={() => save(essentialOnly)} className="min-h-11 rounded-full border border-line px-4 py-2 text-sm font-semibold">Reject optional</button>
      <button type="button" onClick={() => save(preferences)} className="min-h-11 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-ink sm:col-span-2">Save preferences</button>
    </div>
    <p className="mt-4 text-xs text-muted">Optional tracking is off until you choose to allow it. You can revisit these settings at any time. <a href="/privacy" className="underline underline-offset-2">Privacy policy</a></p>
  </dialog>;
}
export function CookiePreferencesButton() {
  return <button type="button" aria-haspopup="dialog" aria-controls="cookie-preferences-dialog" className="ml-2 underline underline-offset-2 hover:opacity-100" onClick={() => window.dispatchEvent(new Event('open-cookie-preferences'))}>Cookie preferences</button>;
}
