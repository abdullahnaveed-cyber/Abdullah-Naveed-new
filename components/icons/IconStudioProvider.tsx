'use client';
import {createContext,useContext,type ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import {defaultStudio,type IconStudioSettings,type IconTheme} from '@/lib/icon-studio-policy';
const Studio=createContext<IconTheme>(defaultStudio().public);
export function IconStudioProvider({settings,children}:{settings:IconStudioSettings;children:ReactNode}){
 const path=usePathname();return <Studio.Provider value={path==='/admin'||path?.startsWith('/admin/')?settings.admin:settings.public}>{children}</Studio.Provider>;
}
export const useIconTheme=()=>useContext(Studio);
