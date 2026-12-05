'use client';
import {usePathname} from 'next/navigation';
import type {ReactNode} from 'react';
export type ChromeRule={path:string;showHeader:boolean;showFooter:boolean};
export function StudioChrome({children,rules,part}:{children:ReactNode;rules:ChromeRule[];part:'header'|'footer'}){const pathname=usePathname();const rule=rules.find(r=>r.path===pathname);if(rule&&(part==='header'?!rule.showHeader:!rule.showFooter))return null;return <>{children}</>;}
