import { getPublicGeo } from '@/lib/geo-store';
import type { GeoKey } from '@/lib/geo-policy';
import { CheckCircle, LinkIcon, ChevronDown } from '@/components/icons/FilledIcons';
export async function PublicGeoSection({pageKey}:{pageKey:GeoKey}) {
  const content=await getPublicGeo(pageKey);
  if(!content)return null;
  return <section className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16" aria-labelledby={`geo-${pageKey}`}>
    <div className="rounded-[2rem] border border-current/10 bg-card p-6 sm:p-10">
      <div className={`grid min-w-0 gap-8 ${content.answers.length||content.references.length?"lg:grid-cols-2":""}`}>
        <div className="min-w-0"><h2 id={`geo-${pageKey}`} className="break-words text-3xl font-semibold tracking-tight md:text-4xl">{content.heading}</h2>{content.summary&&<p className="mt-5 whitespace-pre-wrap break-words text-base leading-relaxed text-muted">{content.summary}</p>}
        {content.takeaways.length>0&&<ul className="mt-6 space-y-3">{content.takeaways.map(t=><li key={t} className="flex min-w-0 items-start gap-3 text-sm leading-relaxed"><CheckCircle aria-hidden="true" className="mt-1 shrink-0 text-brand"/><span className="break-words">{t}</span></li>)}</ul>}</div>
        {(content.answers.length>0||content.references.length>0)&&<div className="min-w-0 space-y-5">{content.answers.length>0&&<div className="space-y-2"><h3 className="text-lg font-semibold">Questions &amp; answers</h3>{content.answers.map((a,i)=><details key={a.q} open={i===0} className="group rounded-2xl border border-current/10 p-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"><span className="break-words">{a.q}</span><ChevronDown aria-hidden="true" className="shrink-0 text-brand transition-transform group-open:rotate-180"/></summary><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">{a.a}</p></details>)}</div>}
        {content.references.length>0&&<div><h3 className="text-lg font-semibold">Supporting references</h3><ul className="mt-3 space-y-3">{content.references.map(url=><li key={url}><a href={url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-start gap-2 break-all text-sm underline underline-offset-4"><LinkIcon aria-hidden="true" className="mt-1 shrink-0 text-brand"/>{url}</a></li>)}</ul></div>}</div>}
      </div>
    </div>
  </section>;
}
