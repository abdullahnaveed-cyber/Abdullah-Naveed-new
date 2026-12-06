'use client';
import {createContext,useContext,useMemo,type ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import {defaultStudio,pageForPath,themeForPage,type IconStudioSettings,type IconTheme} from '@/lib/icon-studio-policy';
const Studio=createContext<IconTheme>(defaultStudio().public);
export function IconStudioProvider({settings,children}:{settings:IconStudioSettings;children:ReactNode}){
 const path=usePathname()??'/';const scope=path==='/admin'||path.startsWith('/admin/')?'admin':'public';
 const theme=useMemo(()=>themeForPage(settings[scope],pageForPath(path,scope)),[settings,scope,path]);
 return <Studio.Provider value={theme}>{children}</Studio.Provider>;
}
export function IconThemePreview({theme,children}:{theme:IconTheme;children:ReactNode}){return <Studio.Provider value={theme}>{children}</Studio.Provider>;}
export const useIconTheme=()=>useContext(Studio);
