import Link from 'next/link';
import { Search } from '@/components/icons/FilledIcons';
export function SearchShortcut(){return <Link href="/search" prefetch={false} aria-label="Search website" title="Search website" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink hover:text-brand-dark"><Search aria-hidden="true" size={16}/></Link>;}
