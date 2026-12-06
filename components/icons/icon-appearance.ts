import type {CSSProperties} from 'react';
import type {resolveStudioIcon} from '@/lib/icon-studio-policy';
import styles from './icon-appearance.module.css';
type Choice=ReturnType<typeof resolveStudioIcon>;
export function iconAppearance(choice:Choice,style?:CSSProperties,color?:string,className?:string){
 const appearance:CSSProperties & {'--studio-icon-hover-color'?:string}={...style,...(choice.color||color?{color:choice.color??color}:{}),...(choice.hoverColor?{'--studio-icon-hover-color':choice.hoverColor}:{})};
 return {style:appearance,className:[className,choice.motion!=='none'?`studio-icon-${choice.motion}`:'',choice.hoverColor?styles.hoverColor:''].filter(Boolean).join(' ')};
}
