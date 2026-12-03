import Link from 'next/link';
import { FaSearch } from 'react-icons/fa';
export function SearchShortcut(){return <Link href="/search" prefetch={false} aria-label="Search website" title="Search website" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink hover:text-brand-dark"><FaSearch aria-hidden="true" size={16}/></Link>;}
