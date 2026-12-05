import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { readProfitVisibility } from '@/lib/profit-suite';
import { getPage } from '@/lib/pages';
import { buildMetadata } from '@/lib/seo';
import { ProfitCalculator } from '@/components/calculator/ProfitCalculator';
export const dynamic = 'force-dynamic';
export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('profit-calculator');
  if (!readProfitVisibility(page).publicBusinesses.length) return {title:'Page unavailable',robots:{index:false,follow:false}};
  return buildMetadata({title:'Profit Calculator',description:'Estimate business profit, expenses, margins and model-specific financial metrics.',path:'/profit-calculator'});
}
export default async function ProfitCalculatorPage() {
  // A missing record, false flag or database read failure must never publish the tool.
  const visibility=readProfitVisibility(await getPage('profit-calculator'));
  if (!visibility.publicBusinesses.length) notFound();
  return <div className="mx-auto max-w-7xl px-5 pb-16 pt-28 md:px-8 md:pt-32">
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap gap-3 text-sm text-muted"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Profit Calculator</span></nav>
    <header className="mb-8 max-w-3xl"><p className="mb-3 text-xs font-semibold uppercase tracking-widest text-brand-dark">Business tools</p><h1 className="text-4xl font-semibold tracking-tight md:text-6xl">Profit Calculator<span className="text-brand">.</span></h1><p className="mt-4 text-base leading-relaxed text-muted md:text-lg">Choose your business model and estimate profitability, expenses and key financial metrics.</p></header>
    <ProfitCalculator businesses={visibility.publicBusinesses} models={visibility.publicModels} />
  </div>;
}
