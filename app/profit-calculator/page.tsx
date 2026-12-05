import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPage } from '@/lib/pages';
import { buildMetadata } from '@/lib/seo';
import { ProfitCalculator } from '@/components/calculator/ProfitCalculator';
export const dynamic = 'force-dynamic';
export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('profit-calculator');
  if (page?.visible !== true) return {title:'Page unavailable',robots:{index:false,follow:false}};
  return buildMetadata({title:'Profit Calculator',description:'Estimate monthly product sales profit, costs, margin and break-even units.',path:'/profit-calculator'});
}
export default async function ProfitCalculatorPage() {
  // A missing record, false flag or database read failure must never publish the tool.
  if ((await getPage('profit-calculator'))?.visible !== true) notFound();
  return <div className="mx-auto max-w-7xl px-5 pb-16 pt-28 md:px-8 md:pt-32">
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap gap-3 text-sm text-muted"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Profit Calculator</span></nav>
    <header className="mb-8 max-w-3xl"><p className="mb-3 text-xs font-semibold uppercase tracking-widest text-brand-dark">Business tools</p><h1 className="text-4xl font-semibold tracking-tight md:text-6xl">Profit Calculator<span className="text-brand">.</span></h1><p className="mt-4 text-base leading-relaxed text-muted md:text-lg">Understand your product costs, monthly profit margin and break-even sales before making your next business decision.</p></header>
    <ProfitCalculator />
  </div>;
}
