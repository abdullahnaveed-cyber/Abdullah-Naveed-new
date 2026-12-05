import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { Search, ArrowRight, ArrowLeft } from '@/components/icons/FilledIcons';
import { consumeQuota } from '@/lib/request-security';
import { findPublicContent } from '@/lib/public-search';
import { GROUP_LABELS, SEARCH_GROUPS, PAGE_SIZE, queryOptions, searchHref, type SearchResult } from '@/lib/public-search-policy';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Search',description:'Find public pages, services, courses and articles.',robots:{index:false,follow:false}};
export default async function SearchPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  const {query,group,page,valid}=queryOptions(await searchParams);
  let results:SearchResult[]=[],truncated=false,error='';
  if(valid){
    try{
      const incoming=await headers();
      const quota=await consumeQuota('search',new Request('https://localhost/search',{headers:{'x-forwarded-for':incoming.get('x-forwarded-for')||''}}));
      if(!quota.allowed)error=quota.status===429?'Search limit reached. Please try again later.':'Search is temporarily unavailable.';
      else ({results,truncated}=await findPublicContent(query,group));
    }catch{error='Search is temporarily unavailable. Please use the navigation or try again later.';}
  }
  const pages=Math.max(1,Math.ceil(results.length/PAGE_SIZE));const current=Math.min(page,pages);
  return <div className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 md:pt-36">
    <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true"> / </span><span aria-current="page">Search</span></nav>
    <header className="rounded-panel border border-line bg-card p-4 sm:p-10">
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-brand-dark">Explore the website</p>
      <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">Find what you need.</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-muted">Search public services, courses, articles, activities and projects in one place.</p>
      <form action="/search" method="get" className="mt-7 flex flex-col gap-3 sm:flex-row" role="search">
        <label htmlFor="site-search-query" className="sr-only">Search website</label>
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-line bg-page px-4 focus-within:ring-2 focus-within:ring-brand-dark"><Search aria-hidden="true" className="shrink-0 text-brand-dark"/><input id="site-search-query" name="q" type="search" minLength={2} maxLength={120} required defaultValue={query} placeholder="What are you looking for?" className="min-h-14 w-full min-w-0 bg-transparent text-base outline-none focus-visible:outline-none"/></div>
        {group!=='all'&&<input type="hidden" name="type" value={group}/>}
        <button className="min-h-12 rounded-xl bg-ink px-7 font-semibold text-white hover:opacity-90">Search</button>
      </form>
    </header>
    <nav aria-label="Filter search results" className="my-6 flex flex-wrap gap-2">{SEARCH_GROUPS.map(g=><Link key={g} prefetch={false} href={searchHref(query,g)} aria-current={g===group?'page':undefined} className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-medium ${g===group?'border-ink bg-ink text-white':'border-line bg-card hover:border-brand-dark'}`}>{GROUP_LABELS[g]}</Link>)}</nav>
    {error?<p role="alert" className="rounded-card border border-line bg-card p-6">{error}</p>:!valid?<section className="rounded-card border border-line bg-card p-8"><h2 className="text-xl font-semibold">Start with a keyword</h2><p className="mt-2 text-muted">Enter at least two letters or numbers.</p></section>:<section aria-labelledby="search-results-heading">
      <h2 id="search-results-heading" className="text-xl font-semibold">{results.length} {results.length===1?'match':'matches'} for <span className="break-words">“{query}”</span></h2>
      {truncated&&<p className="mt-2 text-sm text-muted">Showing matches within the current search capacity (up to 200 records per content type). More records may exist.</p>}
      {results.length===0?<div className="mt-5 rounded-card border border-line bg-card p-8"><h3 className="text-lg font-semibold">No matching content found</h3><p className="mt-2 text-muted">Try a shorter keyword or choose All results.</p><Link prefetch={false} href={searchHref(query)} className="mt-4 inline-block font-medium text-brand-dark underline">Search all categories</Link></div>:<ul className="mt-5 grid gap-3 sm:grid-cols-2">{results.slice((current-1)*PAGE_SIZE,current*PAGE_SIZE).map(result=><li key={result.path} className="min-w-0"><Link href={result.path} prefetch={false} className="group flex h-full flex-col rounded-card border border-line bg-card p-5 transition-colors hover:border-brand-dark sm:p-6"><span className="text-xs font-semibold uppercase tracking-wider text-brand-dark">{GROUP_LABELS[result.group]}</span><h3 className="mt-3 break-words text-xl font-semibold">{result.title}</h3>{result.summary&&<p className="mt-3 break-words text-sm leading-relaxed text-muted">{result.summary}</p>}<span className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm font-medium">View content <ArrowRight aria-hidden="true" className="text-brand-dark"/></span></Link></li>)}</ul>}
      {pages>1&&<nav aria-label="Search result pages" className="mt-8 flex flex-wrap items-center justify-between gap-3"><div>{current>1&&<Link prefetch={false} href={searchHref(query,group,current-1)} className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2"><ArrowLeft aria-hidden="true"/> Previous</Link>}</div><span className="text-sm text-muted">Page {current} of {pages}</span><div>{current<pages&&<Link prefetch={false} href={searchHref(query,group,current+1)} className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2">Next <ArrowRight aria-hidden="true"/></Link>}</div></nav>}
    </section>}
  </div>;
}
