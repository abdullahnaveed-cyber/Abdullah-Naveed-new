'use client';
import {useEffect,useRef,useState,type ReactNode,type SVGProps} from 'react';

// External <use> may be missing even when a stale manifest says the asset exists.
// Keep local artwork visible until the actual referenced geometry is measurable.
type Props=Omit<SVGProps<SVGSVGElement>,'children'> & {asset:string;fallback:ReactNode;label?:string};
export function ReliableSolarIcon({asset,fallback,label,...props}:Props){
 const ref=useRef<SVGUseElement>(null);
 const [readyAsset,setReadyAsset]=useState<string|null>(null);
 const valid=/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(asset);
 const ready=valid&&readyAsset===asset;
 useEffect(()=>{
  setReadyAsset(null);if(!valid)return;
  let timer:ReturnType<typeof setTimeout>|undefined,stopped=false,attempts=0;
  function measure(){
   if(stopped)return;
   try{const b=ref.current?.getBBox();if(b&&b.width>0&&b.height>0){setReadyAsset(asset);return;}}catch{/* retain the inline fallback */}
   if(++attempts<24)timer=setTimeout(measure,100);
  }
  timer=setTimeout(measure,0);
  return()=>{stopped=true;if(timer!==undefined)clearTimeout(timer);};
 },[asset,valid]);
 return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props} data-solar-icon={asset} data-solar-ready={ready?'true':'false'}>
  {label&&<title>{label}</title>}
  {!ready&&<g aria-hidden="true">{fallback}</g>}
  {valid&&<use ref={ref} href={`/solar-icons/${asset}.svg#icon`} width="24" height="24" opacity={ready?1:0} aria-hidden="true"/>}
 </svg>;
}
