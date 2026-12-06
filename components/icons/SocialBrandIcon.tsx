'use client';
import {FaYoutube,FaWhatsapp,FaFacebookF,FaInstagram,FaLinkedinIn,FaXTwitter,FaTiktok,FaGithub} from 'react-icons/fa6';
import type {SocialId} from '@/lib/social-icon-policy';
import {BRAND_KEYS,resolveStudioIcon} from '@/lib/icon-studio-policy';
import {useIconTheme} from './IconStudioProvider';
import {iconAppearance} from './icon-appearance';
const brands={youtube:FaYoutube,whatsapp:FaWhatsapp,facebook:FaFacebookF,instagram:FaInstagram,linkedin:FaLinkedinIn,x:FaXTwitter,tiktok:FaTiktok,github:FaGithub};
export function SocialBrandIcon({id,asset='',size=16}:{id:SocialId;asset?:string;size?:number}){
 const choice=resolveStudioIcon(useIconTheme(),BRAND_KEYS[id]);const dimension=choice.size??size;const appearance=iconAppearance(choice);const Icon=brands[id];
 if(asset){const mask=`url("${asset}")`;return <span aria-hidden="true" className={appearance.className} data-studio-icon={BRAND_KEYS[id]} style={{...appearance.style,display:'inline-block',flexShrink:0,width:dimension,height:dimension,backgroundColor:'currentColor',maskImage:mask,WebkitMaskImage:mask,maskSize:'contain',WebkitMaskSize:'contain',maskPosition:'center',WebkitMaskPosition:'center',maskRepeat:'no-repeat',WebkitMaskRepeat:'no-repeat'}}/>;}
 return <Icon size={dimension} aria-hidden="true" {...appearance} data-studio-icon={BRAND_KEYS[id]}/>;
}
